import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Float "mo:core/Float";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Text "mo:core/Text";
import IcHttp "mo:caffeineai-http-outcalls/outcall";
import WTypes "../types/weather";

module {
  let oneHourNs : Int = 3_600_000_000_000;

  public func buildCacheKey(lat : Float, lng : Float) : Text {
    let latR = (lat * 100.0).toInt().toFloat() / 100.0;
    let lngR = (lng * 100.0).toInt().toFloat() / 100.0;
    latR.toText() # "," # lngR.toText();
  };

  func parseFloat(s : Text) : Float {
    let trimmed = s.trim(#text " ").trim(#text "\n").trim(#text "\r");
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

  func parseInt(s : Text) : Nat {
    let trimmed = s.trim(#text " ").trim(#text "\n").trim(#text "\r");
    switch (Nat.fromText(trimmed)) {
      case (?n) n;
      case null {
        let f = parseFloat(trimmed);
        if (f < 0.0) 0 else Int.abs(f.toInt());
      };
    };
  };

  func extractFloatArray(json : Text, key : Text) : [Float] {
    let needle = "\"" # key # "\":[";
    let parts = json.split(#text needle).toArray();
    if (parts.size() < 2) return [];
    let after = parts[1];
    let bp = after.split(#text "]").toArray();
    if (bp.size() == 0) return [];
    let result = List.empty<Float>();
    for (tok in bp[0].split(#text ",")) { result.add(parseFloat(tok)) };
    result.toArray();
  };

  func extractNatArray(json : Text, key : Text) : [Nat] {
    let needle = "\"" # key # "\":[";
    let parts = json.split(#text needle).toArray();
    if (parts.size() < 2) return [];
    let after = parts[1];
    let bp = after.split(#text "]").toArray();
    if (bp.size() == 0) return [];
    let result = List.empty<Nat>();
    for (tok in bp[0].split(#text ",")) { result.add(parseInt(tok)) };
    result.toArray();
  };

  func extractStringArray(json : Text, key : Text) : [Text] {
    let needle = "\"" # key # "\":[";
    let parts = json.split(#text needle).toArray();
    if (parts.size() < 2) return [];
    let after = parts[1];
    let bp = after.split(#text "]").toArray();
    if (bp.size() == 0) return [];
    let result = List.empty<Text>();
    for (tok in bp[0].split(#text ",")) {
      let t = tok.trim(#text " ").trim(#text "\"");
      if (not t.isEmpty()) result.add(t);
    };
    result.toArray();
  };

  func weatherCodeToCondition(code : Nat) : Text {
    if (code == 0) "Clear Sky"
    else if (code <= 3) "Partly Cloudy"
    else if (code <= 9) "Foggy"
    else if (code <= 19) "Drizzle"
    else if (code <= 29) "Rain"
    else if (code <= 39) "Snow"
    else if (code <= 49) "Thunderstorm"
    else "Overcast";
  };

  public func parseOpenMeteoResponse(jsonText : Text, lat : Float, lng : Float) : ?WTypes.WeatherData {
    let daily        = extractStringArray(jsonText, "time");
    let precipArr    = extractFloatArray(jsonText, "precipitation_sum");
    let tempMaxArr   = extractFloatArray(jsonText, "temperature_2m_max");
    let tempMinArr   = extractFloatArray(jsonText, "temperature_2m_min");
    let codeArr      = extractNatArray(jsonText, "weathercode");
    let humidArr     = extractFloatArray(jsonText, "relativehumidity_2m_max");
    let windArr      = extractFloatArray(jsonText, "windspeed_10m_max");
    let uvArr        = extractFloatArray(jsonText, "uv_index_max");

    let numDays = daily.size();
    if (numDays == 0) return null;

    let forecasts = List.empty<WTypes.WeatherForecast>();
    let alerts    = List.empty<WTypes.IrrigationAlert>();
    var i = 0;
    while (i < numDays) {
      let precip  = if (i < precipArr.size())  precipArr[i]  else 0.0;
      let tmax    = if (i < tempMaxArr.size())  tempMaxArr[i]  else 25.0;
      let tmin    = if (i < tempMinArr.size())  tempMinArr[i]  else 15.0;
      let code    = if (i < codeArr.size())     codeArr[i]     else 0;
      let humid   = if (i < humidArr.size())    humidArr[i]    else 60.0;
      let wind    = if (i < windArr.size())     windArr[i]     else 10.0;
      let uv      = if (i < uvArr.size())       uvArr[i]       else 3.0;
      let condition = weatherCodeToCondition(code);

      forecasts.add({
        date = daily[i]; tempMin = tmin; tempMax = tmax;
        precipitation = precip; humidity = humid; windSpeed = wind; uvIndex = uv;
        condition; icon = code.toText(); source = #openMeteo;
      });

      // Generate irrigation alert for today
      if (i == 0) {
        if (precip > 10.0) {
          alerts.add({ message = "Rain expected today — skip irrigation"; alertType = #skip; severity = #info });
        } else if (tmax > 40.0) {
          alerts.add({ message = "Extreme heat — irrigate in early morning"; alertType = #urgent; severity = #danger });
        } else if (precip < 2.0 and tmax > 32.0) {
          alerts.add({ message = "Dry and hot — consider irrigating today"; alertType = #irrigate; severity = #warning });
        };
      };

      i += 1;
    };

    ?{
      location = lat.toText() # "," # lng.toText();
      lat; lng;
      forecasts  = forecasts.toArray();
      alerts     = alerts.toArray();
      airQuality = null;
      soilMoisture = null;
      cachedAt   = Time.now();
    };
  };

  public func fetchForecast(
    lat       : Float,
    lng       : Float,
    transform : IcHttp.Transform,
  ) : async WTypes.WeatherData {
    let url = "https://api.open-meteo.com/v1/forecast?latitude=" # lat.toText()
      # "&longitude=" # lng.toText()
      # "&daily=precipitation_sum,temperature_2m_max,temperature_2m_min,weathercode,relativehumidity_2m_max,windspeed_10m_max,uv_index_max"
      # "&timezone=auto";
    let responseText = await IcHttp.httpGetRequest(url, [], transform);
    switch (parseOpenMeteoResponse(responseText, lat, lng)) {
      case (?data) data;
      case null {{
        location = lat.toText() # "," # lng.toText();
        lat; lng; forecasts = []; alerts = [];
        airQuality = null; soilMoisture = null; cachedAt = Time.now();
      }};
    };
  };

  public func getCachedOrFetch(
    cache     : Map.Map<Text, WTypes.WeatherCacheEntry>,
    lat       : Float,
    lng       : Float,
    transform : IcHttp.Transform,
  ) : async WTypes.WeatherData {
    let key = buildCacheKey(lat, lng);
    let now = Time.now();
    switch (cache.get(key)) {
      case (?entry) {
        if (entry.expiresAt > now) { return entry.data };
      };
      case null {};
    };

    let data = await fetchForecast(lat, lng, transform);
    cache.add(key, {
      latKey    = lat.toText();
      lngKey    = lng.toText();
      data;
      expiresAt = now + oneHourNs;
    });
    data;
  };
};
