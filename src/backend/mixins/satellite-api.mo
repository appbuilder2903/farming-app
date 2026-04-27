import Map "mo:core/Map";
import Float "mo:core/Float";
import IcHttp "mo:caffeineai-http-outcalls/outcall";
import STypes "../types/satellite";
import SatelliteLib "../lib/satellite";

mixin (
  ndviCache : Map.Map<Text, STypes.NdviCacheEntry>,
) {
  public query func satelliteTransform(input : IcHttp.TransformationInput) : async IcHttp.TransformationOutput {
    IcHttp.transform(input);
  };

  public shared ({ caller = _ }) func getNdviData(
    lat : Float,
    lng : Float,
  ) : async STypes.NdviResult {
    await SatelliteLib.getCachedOrFetch(ndviCache, lat, lng, satelliteTransform);
  };

  /// Return the cached NDVI trend (null if not cached or expired).
  public query func getCachedNdvi(lat : Float, lng : Float) : async ?STypes.NdviTrend {
    let key = SatelliteLib.buildCacheKey(lat, lng);
    switch (ndviCache.get(key)) {
      case (?entry) ?entry.trend;
      case null     null;
    };
  };
};
