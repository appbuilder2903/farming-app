import Map "mo:core/Map";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Time "mo:core/Time";
import IcHttp "mo:caffeineai-http-outcalls/outcall";
import WTypes "../types/weather";
import WeatherLib "../lib/weather";

mixin (
  weatherCache : Map.Map<Text, WTypes.WeatherCacheEntry>,
) {
  public query func weatherTransform(input : IcHttp.TransformationInput) : async IcHttp.TransformationOutput {
    IcHttp.transform(input);
  };

  public shared ({ caller = _ }) func getWeatherForecast(
    lat : Float,
    lng : Float,
  ) : async { #ok : WTypes.WeatherData; #err : Text } {
    let key = WeatherLib.buildCacheKey(lat, lng);
    let now = Time.now();
    let oneHourNs : Int = 3_600_000_000_000;

    // Check cache first
    switch (weatherCache.get(key)) {
      case (?entry) {
        if (entry.expiresAt > now) {
          return #ok(entry.data);
        };
      };
      case null {};
    };

    // Primary: Open-Meteo (no API key needed)
    try {
      let data = await WeatherLib.fetchForecast(lat, lng, weatherTransform);
      if (data.forecasts.size() > 0) {
        weatherCache.add(key, {
          latKey    = lat.toText();
          lngKey    = lng.toText();
          data;
          expiresAt = now + oneHourNs;
        });
        return #ok(data);
      };
    } catch (_) {};

    #err("Failed to fetch weather forecast. Please try again later.");
  };

  public query func getCachedWeather(lat : Float, lng : Float) : async ?WTypes.WeatherData {
    let key = WeatherLib.buildCacheKey(lat, lng);
    switch (weatherCache.get(key)) {
      case (?entry) ?entry.data;
      case null     null;
    };
  };
};
