import Common "common";

/// Crop recommendation and advisory types.
module {
  /// Market demand level for a recommended crop.
  public type MarketDemand = { #high; #medium; #low };

  /// A single crop recommendation with expected returns.
  public type CropRecommendation = {
    cropName         : Text;
    variety          : Text;
    successRate      : Float;   // 0.0–1.0
    expectedYield    : Text;    // e.g. "35 quintal/acre"
    waterRequirement : Text;    // e.g. "Medium — 500mm/season"
    fertilizerNeeds  : Text;
    plantingSeason   : Text;
    harvestSeason    : Text;
    estimatedRevenue : Float;   // INR/acre
    inputCost        : Float;   // INR/acre
    profitMargin     : Float;   // 0.0–1.0
    marketDemand     : MarketDemand;
    source           : Common.ApiSource;
  };

  /// Persisted recommendation request+result record.
  public type RecommendationRecord = {
    id              : Text;
    userId          : Common.UserId;
    soilType        : Text;
    rainfallMm      : Nat;
    temperature     : Float;
    season          : Text;
    farmSize        : Float;    // acres
    waterAvailability : Text;
    budget          : Float;    // INR
    region          : Text;
    recommendations : [CropRecommendation];
    sources         : [Text];
    createdAt       : Common.Timestamp;
  };

  /// Frontend input for requesting crop recommendations.
  public type RecommendationRequest = {
    soilType          : Text;
    rainfallMm        : Nat;
    temperature       : Float;
    season            : Text;
    farmSize          : Float;
    waterAvailability : Text;
    budget            : Float;
    region            : Text;
  };

  // ── Legacy aliases kept for backwards compatibility with main.mo seed data ──
  public type RecommendedCrop = CropRecommendation;
  public type CreateRecommendationInput = RecommendationRequest;
};
