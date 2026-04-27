import List "mo:core/List";
import Time "mo:core/Time";
import Float "mo:core/Float";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import IcHttp "mo:caffeineai-http-outcalls/outcall";
import Types "../types/prices";
import UTypes "../types/users";
import PriceLib "../lib/prices";
import UserLib "../lib/users";

mixin (
  priceCache  : List.List<Types.PriceRecord>,
  profiles    : List.List<UTypes.UserProfile>,
  nextPriceId : Nat,
) {
  public query func pricesTransform(input : IcHttp.TransformationInput) : async IcHttp.TransformationOutput {
    IcHttp.transform(input);
  };

  func _extractFieldPrices(json : Text, key : Text) : Text {
    let needle = "\"" # key # "\":\"";
    let parts = json.split(#text needle).toArray();
    if (parts.size() < 2) return "";
    let after = parts[1];
    let vp = after.split(#text "\"").toArray();
    if (vp.size() == 0) return "";
    vp[0];
  };

  func _parseFloat(s : Text) : Float {
    let t = s.trim(#text " ").trim(#text "\"").trim(#text "\n");
    if (t.isEmpty()) return 0.0;
    let (neg, rest) = if (t.startsWith(#text "-")) (true, t.trimStart(#text "-")) else (false, t);
    let parts = rest.split(#text ".").toArray();
    if (parts.size() == 0) return 0.0;
    let ip : Float = switch (Nat.fromText(parts[0])) { case (?n) n.toFloat(); case null 0.0 };
    let fp : Float = if (parts.size() > 1) {
      let ft = parts[1]; let fl = ft.size();
      switch (Nat.fromText(ft)) {
        case (?n) { var d : Float = 1.0; var i = 0; while (i < fl) { d := d * 10.0; i += 1 }; n.toFloat() / d };
        case null 0.0;
      };
    } else { 0.0 };
    let r = ip + fp;
    if (neg) -r else r;
  };

  func _extractPrice(json : Text, key : Text) : Float {
    let asStr = _extractFieldPrices(json, key);
    if (not asStr.isEmpty()) {
      let f = _parseFloat(asStr);
      if (f > 0.0) return f;
    };
    let needle = "\"" # key # "\":";
    let parts = json.split(#text needle).toArray();
    if (parts.size() < 2) return 0.0;
    var v = "";
    for (ch in parts[1].toIter()) {
      if (ch == ',' or ch == '}' or ch == '\n' or ch == ']' or ch == ' ') {}
      else { v := v # Text.fromChar(ch) };
    };
    _parseFloat(v);
  };

  // Parse Agmarknet / data.gov.in records
  func _parseAgmarknetRecords(jsonText : Text) : [Types.CreatePriceInput] {
    let result = List.empty<Types.CreatePriceInput>();
    let segments = jsonText.split(#text "},{");
    var parsedResults : List.List<Types.CreatePriceInput> = List.nil();
    for (seg in segments) {
      let market    = _extractFieldPrices(seg, "market");
      let commodity = _extractFieldPrices(seg, "commodity");
      let state     = _extractFieldPrices(seg, "state");
      let district  = _extractFieldPrices(seg, "district");
      let variety   = _extractFieldPrices(seg, "variety");
      let minP      = _extractPrice(seg, "min_price");
      let maxP      = _extractPrice(seg, "max_price");
      let modal     = _extractPrice(seg, "modal_price");
      let date      = _extractFieldPrices(seg, "arrival_date");
      if (not market.isEmpty() and not commodity.isEmpty() and modal > 0.0) {
        parsedResults := List.push({
          mandiId    = "APMC_" # state # "_" # market;
          mandiName  = market;
          district   = if (district.isEmpty()) market else district;
          state;
          commodity;
          variety    = if (variety.isEmpty()) "Local" else variety;
          minPrice   = if (minP == 0.0) modal * 0.9 else minP;
          maxPrice   = if (maxP == 0.0) modal * 1.1 else maxP;
          modalPrice = modal;
          arrivalDate = if (date.isEmpty()) "latest" else date;
          source     = #agmarknet;
        }, parsedResults);
      };
    };
    List.toArray(parsedResults);
  };

  // Parse eNAM records
  func _parseENamRecords(jsonText : Text) : [Types.CreatePriceInput] {
    let result = List.empty<Types.CreatePriceInput>();
    let segments = jsonText.split(#text "},{");
    var parsedResults : List.List<Types.CreatePriceInput> = List.nil();
    for (seg in segments) {
      let commodity = _extractFieldPrices(seg, "commodity_name");
      let market    = _extractFieldPrices(seg, "market_name");
      let state     = _extractFieldPrices(seg, "state");
      let modal     = _extractPrice(seg, "modal_price");
      if (not market.isEmpty() and not commodity.isEmpty() and modal > 0.0) {
        parsedResults := List.push({
          mandiId    = "eNAM_" # state # "_" # market;
          mandiName  = market;
          district   = market;
          state;
          commodity;
          variety    = "Local";
          minPrice   = modal * 0.92;
          maxPrice   = modal * 1.08;
          modalPrice = modal;
          arrivalDate = "latest";
          source     = #enam;
        }, parsedResults);
      };
    };
    List.toArray(parsedResults);
  };

  func _addPriceInputs(inputs : [Types.CreatePriceInput]) : Nat {
    var added = 0;
    for (input in inputs.values()) {
      switch (PriceLib.upsertPrice(priceCache, input)) {
        case (#ok(_)) { added += 1 };
        case (#err(_)) {};
      };
    };
    added;
  };

  public shared ({ caller }) func upsertPrice(
    input : Types.CreatePriceInput
  ) : async { #ok : Types.PriceRecord; #err : Text } {
    if (not UserLib.isAdmin(profiles, caller)) {
      return #err("Unauthorized: admin required");
    };
    PriceLib.upsertPrice(priceCache, input);
  };

  public query func getPrices(mandiId : Text, commodity : Text) : async [Types.PriceRecord] {
    PriceLib.queryPrices(priceCache, mandiId, commodity);
  };

  public query func getPricesByCommodity(commodity : Text) : async [Types.PriceRecord] {
    PriceLib.queryByCommodity(priceCache, commodity);
  };

  public shared ({ caller = _ }) func fetchLivePrices() : async { #ok : Nat; #err : Text } {
    var totalAdded = 0;
    var anySuccess = false;

    // Source 1: Agmarknet via data.gov.in
    let agmarkApiKey = "579b464db66ec23bdd000001cdd3946e11ce4184335873ac3c23d69f";
    let agmarkUrl = "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070"
      # "?api-key=" # agmarkApiKey # "&format=json&limit=100";
    try {
      let responseText = await IcHttp.httpGetRequest(agmarkUrl, [], pricesTransform);
      let inputs = _parseAgmarknetRecords(responseText);
      if (inputs.size() > 0) {
        let added = _addPriceInputs(inputs);
        totalAdded += added;
        anySuccess := true;
      };
    } catch (_) {};

    // Source 2: eNAM
    let enamUrl = "https://enam.gov.in/web/Ajax_ctrl/trade_data_list";
    try {
      let responseText = await IcHttp.httpGetRequest(enamUrl, [], pricesTransform);
      let inputs = _parseENamRecords(responseText);
      if (inputs.size() > 0) {
        let added = _addPriceInputs(inputs);
        totalAdded += added;
        anySuccess := true;
      };
    } catch (_) {};

    if (anySuccess) { #ok(totalAdded) }
    else { #err("Live price fetch unavailable. Showing cached prices.") };
  };

  public query func getAvailableMarkets() : async [Text] {
    var seen : List.List<Text> = List.nil();
    var uniqueMarkets : List.List<Text> = List.nil();
    priceCache.forEach(func(r) {
      let alreadyIn = seen.find(func(m) { m == r.mandiId });
      switch (alreadyIn) {
        case (?_) {};
        case null { 
          seen := List.push(r.mandiId, seen);
          uniqueMarkets := List.push(r.mandiId, uniqueMarkets);
        };
      };
    });
    List.toArray(uniqueMarkets);
  };

  public query func getAllLatestPrices() : async [Types.PriceRecord] {
    let sevenDaysNs : Int = 604_800_000_000_000;
    let cutoff = Time.now() - sevenDaysNs;
    priceCache.filter(func(r) { r.cachedAt >= cutoff }).toArray();
  };
};
