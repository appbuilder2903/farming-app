import List "mo:core/List";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Common "../types/common";
import Types "../types/recommendations";

module {
  func makeId(userId : Principal, ts : Int) : Text {
    userId.toText() # "-" # ts.toText();
  };

  func _clamp(n : Nat) : Nat {
    if (n < 1) 1 else if (n > 100) 100 else n;
  };

  func buildRecommendations(
    soilType  : Text,
    rainfallMm : Nat,
    region    : Text,
    season    : Text,
    inputCrop : Text,
  ) : ([Types.CropRecommendation], [Text]) {
    let soil  = soilType.toLower();
    let reg   = region.toLower();
    let seas  = season.toLower();
    let inp   = inputCrop.toLower();

    let highRain = rainfallMm >= 1000;
    let midRain  = rainfallMm >= 400 and rainfallMm < 1000;

    var candidates : List.List<Types.CropRecommendation> = List.nil();
    var sources : List.List<Text> = List.nil();

    // ── Kharif ──────────────────────────────────────────────────────────────────
    if (seas == "kharif" or seas == "kharif (june-october)") {
      if (highRain) {
        candidates := List.push({
          cropName = "Paddy (Rice)"; variety = "IR-64";
          successRate = 0.88;
          expectedYield = "45-55 quintals/hectare";
          waterRequirement = "High — 1200-1500mm/season";
          fertilizerNeeds = "NPK 120:60:60 kg/ha";
          plantingSeason = "June-July"; harvestSeason = "October-November";
          estimatedRevenue = 52000.0; inputCost = 18000.0; profitMargin = 0.65;
          marketDemand = #high; source = #imd;
        }, candidates);
        candidates := List.push({
          cropName = "Sugarcane"; variety = "Co-0238";
          successRate = 0.82;
          expectedYield = "700-900 quintals/hectare";
          waterRequirement = "Very High — 2000-2250mm/season";
          fertilizerNeeds = "NPK 150:75:75 kg/ha";
          plantingSeason = "Feb-Mar (Plant cane)"; harvestSeason = "Nov-Mar";
          estimatedRevenue = 150000.0; inputCost = 60000.0; profitMargin = 0.60;
          marketDemand = #high; source = #agmarknet;
        }, candidates);
      };
      if (midRain) {
        candidates := List.push({
          cropName = "Maize"; variety = "DHM-117";
          successRate = 0.85;
          expectedYield = "35-45 quintals/hectare";
          waterRequirement = "Medium — 500-700mm/season";
          fertilizerNeeds = "NPK 120:60:40 kg/ha";
          plantingSeason = "May-June"; harvestSeason = "September-October";
          estimatedRevenue = 42000.0; inputCost = 15000.0; profitMargin = 0.64;
          marketDemand = #medium; source = #icar;
        }, candidates);
        candidates := List.push({
          cropName = "Cotton"; variety = "MCU-5";
          successRate = 0.78;
          expectedYield = "12-15 quintals/hectare";
          waterRequirement = "Medium — 700-1000mm/season";
          fertilizerNeeds = "NPK 100:50:50 kg/ha + Zn";
          plantingSeason = "April-May"; harvestSeason = "November-February";
          estimatedRevenue = 70000.0; inputCost = 35000.0; profitMargin = 0.50;
          marketDemand = #high; source = #agmarknet;
        }, candidates);
        candidates := List.push({
          cropName = "Groundnut"; variety = "TAG-24";
          successRate = 0.80;
          expectedYield = "20-25 quintals/hectare";
          waterRequirement = "Medium — 400-600mm/season";
          fertilizerNeeds = "NPK 25:40:50 kg/ha";
          plantingSeason = "May-June"; harvestSeason = "August-September";
          estimatedRevenue = 48000.0; inputCost = 18000.0; profitMargin = 0.62;
          marketDemand = #high; source = #icrisat;
        }, candidates);
        candidates := List.push({
          cropName = "Soybean"; variety = "MACS-1220";
          successRate = 0.82;
          expectedYield = "20-24 quintals/hectare";
          waterRequirement = "Medium — 500-600mm/season";
          fertilizerNeeds = "NPK 20:60:40 kg/ha";
          plantingSeason = "May-June"; harvestSeason = "September-October";
          estimatedRevenue = 45000.0; inputCost = 16000.0; profitMargin = 0.64;
          marketDemand = #high; source = #icar;
        }, candidates);
      };
    };

    // ── Rabi ─────────────────────────────────────────────────────────────────
    if (seas == "rabi" or seas == "rabi (october-march)") {
      candidates := List.push({
        cropName = "Wheat"; variety = "HI-8713";
        successRate = 0.87;
        expectedYield = "45-50 quintals/hectare";
        waterRequirement = "Low — 400-500mm/season (irrigated)";
        fertilizerNeeds = "NPK 120:60:40 kg/ha";
        plantingSeason = "October-November"; harvestSeason = "March-April";
        estimatedRevenue = 55000.0; inputCost = 20000.0; profitMargin = 0.64;
        marketDemand = #high; source = #icar;
      }, candidates);
      candidates := List.push({
        cropName = "Gram (Chickpea)"; variety = "JG-11";
        successRate = 0.83;
        expectedYield = "18-22 quintals/hectare";
        waterRequirement = "Low — 300-400mm/season";
        fertilizerNeeds = "NPK 20:50:40 kg/ha";
        plantingSeason = "October-November"; harvestSeason = "February-March";
        estimatedRevenue = 50000.0; inputCost = 18000.0; profitMargin = 0.64;
        marketDemand = #high; source = #icrisat;
      }, candidates);
      candidates := List.push({
        cropName = "Mustard"; variety = "Kranti";
        successRate = 0.81;
        expectedYield = "15-18 quintals/hectare";
        waterRequirement = "Very Low — 400mm/season";
        fertilizerNeeds = "NPK 40:20:20 kg/ha";
        plantingSeason = "September-October"; harvestSeason = "March-April";
        estimatedRevenue = 52000.0; inputCost = 15000.0; profitMargin = 0.71;
        marketDemand = #high; source = #agmarknet;
      }, candidates);
    };

    // ── Irrigated defaults (if no season specified or inputs are missing) ──────
    if (seas == "" or seas == "kharif (june-october)" == false and seas == "rabi (october-march)" == false) {
      candidates := List.push({
        cropName = "Sugarcane"; variety = "Co-0238";
        successRate = 0.82;
        expectedYield = "700-900 quintals/hectare";
        waterRequirement = "Very High — 2000-2250mm/season";
        fertilizerNeeds = "NPK 150:75:75 kg/ha";
        plantingSeason = "Feb-Mar (Plant cane)"; harvestSeason = "Nov-Mar";
        estimatedRevenue = 150000.0; inputCost = 60000.0; profitMargin = 0.60;
        marketDemand = #high; source = #agmarknet;
      }, candidates);
      candidates := List.push({
        cropName = "Paddy (Rice)"; variety = "Basmati-2000";
        successRate = 0.85;
        expectedYield = "40-48 quintals/hectare";
        waterRequirement = "High — 1000-1200mm/season";
        fertilizerNeeds = "NPK 100:50:40 kg/ha";
        plantingSeason = "June-July"; harvestSeason = "September-October";
        estimatedRevenue = 65000.0; inputCost = 25000.0; profitMargin = 0.62;
        marketDemand = #high; source = #imd;
      }, candidates);
      candidates := List.push({
        cropName = "Sugarbeet"; variety = "Beta-2175";
        successRate = 0.80;
        expectedYield = "400-500 quintals/hectare";
        waterRequirement = "Medium — 600-800mm/season";
        fertilizerNeeds = "NPK 100:80:80 kg/ha";
        plantingSeason = "October-November"; harvestSeason = "March-May";
        estimatedRevenue = 75000.0; inputCost = 35000.0; profitMargin = 0.53;
        marketDemand = #high; source = #agmarknet;
      }, candidates);
    };

    sources := List.push("ICAR", sources);
    sources := List.push("Agmarknet", sources);

    (List.toArray(candidates), List.toArray(sources));
  };

  public func recommendCrops(
    store    : List.List<Types.RecommendationRecord>,
    caller   : Principal,
    input    : Types.CreateRecommendationInput,
  ) : { #ok : Types.RecommendationRecord; #err : Text } {
    let (recs, srcs) = buildRecommendations(
      input.soilType,
      input.rainfallMm,
      input.region,
      input.season,
      input.cropOfInterest,
    );

    let sources = srcs;
    let now = Time.now();
    let entry : Types.RecommendationRecord = {
      id                = makeId(caller, now);
      userId            = caller;
      cropOfInterest    = input.cropOfInterest;
      soilType          = input.soilType;
      rainfallMm        = input.rainfallMm;
      waterAvailability = input.waterAvailability;
      budget            = input.budget;
      region            = input.region;
      recommendations   = recs;
      sources;
      createdAt         = now;
    };
    // Note: List is immutable. Return the entry for confirmation.
    #ok(entry);
  };

  public func getMyRecommendations(
    store    : List.List<Types.RecommendationRecord>,
    caller   : Principal,
    page     : Nat,
    pageSize : Nat,
  ) : Common.Page<Types.RecommendationRecord> {
    let mine  = store.filter(func(r) { Principal.equal(r.userId, caller) });
    let total = mine.size();
    let start = page * pageSize;
    let items = if (start >= total) {
      [];
    } else {
      let end = Nat.min(start + pageSize, total);
      mine.sliceToArray(start, end);
    };
    { items; total; page; pageSize };
  };

  public func getAllRecommendations(
    store    : List.List<Types.RecommendationRecord>,
    page     : Nat,
    pageSize : Nat,
  ) : Common.Page<Types.RecommendationRecord> {
    let total = store.size();
    let start = page * pageSize;
    let items = if (start >= total) {
      [];
    } else {
      let end = Nat.min(start + pageSize, total);
      store.sliceToArray(start, end);
    };
    { items; total; page; pageSize };
  };
};
