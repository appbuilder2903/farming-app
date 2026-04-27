import Common "common";

/// Satellite imagery, NDVI, and soil data types.
module {
  /// NDVI health band classification.
  public type NdviHealth = { #normal; #stressed; #poor };

  /// A single NDVI measurement for a location at a date.
  public type NdviEntry = {
    lat         : Float;
    lng         : Float;
    date        : Text;   // YYYY-MM-DD
    ndviValue   : Float;  // -1.0 to 1.0
    healthScore : NdviHealth;
    source      : Common.ApiSource;
  };

  /// 30-day NDVI trend with soil and advisory data.
  public type NdviTrend = {
    entries         : [NdviEntry];
    /// GeoJSON polygon or bounding box string.
    farmBoundary    : Text;
    soilMoisture    : ?Float;
    recommendations : [Text];
  };

  /// Macro-nutrient soil profile for a location.
  public type SoilData = {
    ph            : Float;
    nitrogen      : Float;  // kg/ha
    phosphorus    : Float;  // mg/kg
    potassium     : Float;  // cmol/kg
    organicMatter : Float;  // %
    moisture      : Float;  // volumetric %
    source        : Common.ApiSource;
  };

  /// Full NDVI result returned to the frontend.
  public type NdviResult = {
    ndvi        : Float;
    healthScore : Text;
    soilMoisture : ?Float;
    source      : Text;
    error       : ?Text;
  };

  /// Cache entry stored in Map keyed by "lat:lng".
  public type NdviCacheEntry = {
    key       : Text;
    trend     : NdviTrend;
    expiresAt : Common.Timestamp;
  };
};
