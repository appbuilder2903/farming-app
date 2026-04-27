import Common "common";

/// Weather forecast and irrigation alert types.
module {
  /// Single-day weather forecast entry.
  public type WeatherForecast = {
    date          : Text;   // YYYY-MM-DD
    tempMin       : Float;
    tempMax       : Float;
    precipitation : Float;  // mm
    humidity      : Float;  // %
    windSpeed     : Float;  // km/h
    uvIndex       : Float;
    condition     : Text;   // human-readable e.g. "Partly Cloudy"
    icon          : Text;   // icon code or URL
    source        : Common.ApiSource;
  };

  /// Irrigation recommendation generated from forecast data.
  public type IrrigationAlertType = { #skip; #irrigate; #urgent };
  public type IrrigationAlertSeverity = { #info; #warning; #danger };

  public type IrrigationAlert = {
    message  : Text;
    alertType : IrrigationAlertType;
    severity : IrrigationAlertSeverity;
  };

  /// Full weather payload for a location, including 7-day forecasts and alerts.
  public type WeatherData = {
    location    : Text;
    lat         : Float;
    lng         : Float;
    forecasts   : [WeatherForecast];
    alerts      : [IrrigationAlert];
    /// Air quality index (0-500 scale).
    airQuality  : ?Float;
    /// Volumetric soil moisture (m³/m³).
    soilMoisture : ?Float;
    cachedAt    : Common.Timestamp;
  };

  /// Cache wrapper used as Map value in canister state.
  public type WeatherCacheEntry = {
    latKey    : Text;
    lngKey    : Text;
    data      : WeatherData;
    expiresAt : Common.Timestamp;
  };
};
