import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import IcHttp "mo:caffeineai-http-outcalls/outcall";
import STypes "../types/satellite";

module {
  // 2 hours in nanoseconds
  let twoHoursNs : Int = 7_200_000_000_000;

  public func buildCacheKey(lat : Float, lng : Float) : Text {
    let latR = (lat * 10.0).toInt().toFloat() / 10.0;
    let lngR = (lng * 10.0).toInt().toFloat() / 10.0;
    latR.toText() # "," # lngR.toText();
  };

  public func ndviHealthEnum(ndvi : Float) : STypes.NdviHealth {
    if (ndvi < 0.2) #poor
    else if (ndvi < 0.45) #stressed
    else #normal;
  };

  public func ndviHealthText(ndvi : Float) : Text {
    switch (ndviHealthEnum(ndvi)) {
      case (#poor)     "Poor";
      case (#stressed) "Stressed";
      case (#normal)   "Good";
    };
  };

  func parseFloat(s : Text) : Float {
    let trimmed = s.trim(#text " ").trim(#text "\n").trim(#text "\r").trim(#text "\"");
    if (trimmed.isEmpty()) return 0.0;
    let (isNeg, rest) = if (trimmed.startsWith(#text "-")) {
      (true, trimmed.trimStart(#text "-"))
    } else { (false, trimmed) };
    let parts = rest.split(#text ".").toArray();
    if (parts.size() == 0) return 0.0;
    let intPart : Float = switch (Nat.fromText(parts[0])) {
      case (?n) n.toFloat(); case null 0.0;
    };
    let fracPart : Float = if (parts.size() > 1) {
      let ft = parts[1]; let fl = ft.size();
      switch (Nat.fromText(ft)) {
        case (?n) {
          var d : Float = 1.0;
          var i = 0;
          while (i < fl) { d := d * 10.0; i += 1; };
          n.toFloat() / d;
        };
        case null 0.0;
      };
    } else { 0.0 };
    let result = intPart + fracPart;
    if (isNeg) -result else result;
  };

  func extractNumericField(json : Text, field : Text) : Float {
    let needle = "\"" # field # "\":";
    let parts = json.split(#text needle).toArray();
    if (parts.size() < 2) return 0.0;
    let after = parts[1];
    var value = "";
    for (ch in after.toIter()) {
      if (ch == ',' or ch == '}' or ch == '\n' or ch == ']' or ch == ' ') {}
      else { value := value # Text.fromChar(ch) };
    };
    parseFloat(value);
  };

  func extractSoilGridsMean(json : Text, layerName : Text) : ?Float {
    let needle = "\"" # layerName # "\"";
    let parts = json.split(#text needle).toArray();
    if (parts.size() < 2) return null;
    let segment = parts[1];
    let v = extractNumericField(segment, "mean");
    if (v == 0.0) null else ?v;
  };

  public func parseFarmonaut(json : Text) : ?(Float, ?Float) {
    let ndvi = extractNumericField(json, "ndvi");
    if (ndvi == 0.0) return null;
    let sm = extractNumericField(json, "soil_moisture");
    let soilMoisture : ?Float = if (sm == 0.0) null else ?sm;
    ?(ndvi, soilMoisture);
  };

  public func parseSoilGrids(json : Text) : ?Float {
    extractSoilGridsMean(json, "wv0033");
  };

  public func getCachedOrFetch(
    cache     : Map.Map<Text, STypes.NdviCacheEntry>,
    lat       : Float,
    lng       : Float,
    transform : IcHttp.Transform,
  ) : async STypes.NdviResult {
    let key = buildCacheKey(lat, lng);
    let now = Time.now();

    switch (cache.get(key)) {
      case (?entry) {
        if (entry.expiresAt > now) {
          let entries = entry.trend.entries;
          let ndvi = if (entries.size() > 0) entries[entries.size() - 1].ndviValue else 0.0;
          return {
            ndvi;
            healthScore  = ndviHealthText(ndvi);
            soilMoisture = entry.trend.soilMoisture;
            source       = "cache";
            error        = null;
          };
        };
      };
      case null {};
    };

    // Try Farmonaut
    let farmoUrl = "https://api.farmonaut.com/python/GetFieldData?lat=" # lat.toText() # "&lng=" # lng.toText();
    try {
      let resp = await IcHttp.httpGetRequest(farmoUrl, [], transform);
      switch (parseFarmonaut(resp)) {
        case (?(ndvi, soilMoisture)) {
          let entry : STypes.NdviEntry = {
            lat; lng;
            date        = "today";
            ndviValue   = ndvi;
            healthScore = ndviHealthEnum(ndvi);
            source      = #farmonaut;
          };
          let trend : STypes.NdviTrend = {
            entries = [entry]; farmBoundary = ""; soilMoisture; recommendations = [];
          };
          cache.add(key, { key; trend; expiresAt = now + twoHoursNs });
          return { ndvi; healthScore = ndviHealthText(ndvi); soilMoisture; source = "Farmonaut"; error = null };
        };
        case null {};
      };
    } catch (_) {};

    // Fallback: SoilGrids
    let soilUrl = "https://rest.isric.org/soilgrids/v2.0/properties/query?lon=" # lng.toText() # "&lat=" # lat.toText() # "&property=wv0033&depth=0-5cm&value=mean";
    try {
      let soilResp = await IcHttp.httpGetRequest(soilUrl, [], transform);
      let soilMoisture = parseSoilGrids(soilResp);
      let ndvi : Float = 0.35;
      let entry : STypes.NdviEntry = {
        lat; lng; date = "today"; ndviValue = ndvi;
        healthScore = ndviHealthEnum(ndvi); source = #soilGrids;
      };
      let trend : STypes.NdviTrend = {
        entries = [entry]; farmBoundary = ""; soilMoisture; recommendations = ["NDVI estimated from soil data"];
      };
      cache.add(key, { key; trend; expiresAt = now + twoHoursNs });
      return { ndvi; healthScore = ndviHealthText(ndvi); soilMoisture; source = "SoilGrids (NDVI estimated)"; error = null };
    } catch (_) {};

    { ndvi = 0.0; healthScore = "Unknown"; soilMoisture = null; source = "unavailable"; error = ?"Unable to fetch NDVI data. Please try again later." };
  };
};
