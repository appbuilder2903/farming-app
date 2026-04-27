import Array "mo:core/Array";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Types "../types/api-health";

module {
  // Record a successful API call; updates avgResponseMs using rolling average
  public func recordSuccess(
    stats : Map.Map<Text, Types.ApiStatus>,
    apiName : Text,
    responseMs : Nat,
  ) {
    let now = Time.now();
    let existing = stats.get(apiName);
    let updated : Types.ApiStatus = switch (existing) {
      case (?s) {
        // rolling average approximation: blend old avg with new sample
        let newAvg = (s.avgResponseMs + responseMs) / 2;
        {
          apiName;
          isActive = true;
          lastSuccessAt = now;
          lastErrorAt = s.lastErrorAt;
          errorCount = 0; // reset on success (consecutive errors only)
          avgResponseMs = newAvg;
          cacheAgeHours = computeCacheAge(now, now);
        };
      };
      case null {
        {
          apiName;
          isActive = true;
          lastSuccessAt = now;
          lastErrorAt = 0;
          errorCount = 0;
          avgResponseMs = responseMs;
          cacheAgeHours = 0.0;
        };
      };
    };
    stats := Map.put(stats, Text.hash(apiName), apiName, apiName, updated);
  };

  // Record a failed API call; increments errorCount and marks inactive if too many
  public func recordError(
    stats : Map.Map<Text, Types.ApiStatus>,
    apiName : Text,
  ) {
    let now = Time.now();
    let existing = stats.get(apiName);
    let updated : Types.ApiStatus = switch (existing) {
      case (?s) {
        let newCount = s.errorCount + 1;
        {
          s with
          isActive = newCount < 5; // mark inactive after 5 consecutive errors
          lastErrorAt = now;
          errorCount = newCount;
          cacheAgeHours = computeCacheAge(now, s.lastSuccessAt);
        };
      };
      case null {
        {
          apiName;
          isActive = false;
          lastSuccessAt = 0;
          lastErrorAt = now;
          errorCount = 1;
          avgResponseMs = 0;
          cacheAgeHours = 0.0;
        };
      };
    };
    stats := Map.put(stats, Text.hash(apiName), apiName, apiName, updated);
  };

  // Return health report with all tracked API statuses
  public func getReport(stats : Map.Map<Text, Types.ApiStatus>) : Types.ApiHealthReport {
    let now = Time.now();
    let statuses = stats.toArray();
    {
      statuses = statuses.map<(Text, Types.ApiStatus), Types.ApiStatus>(
        func((_, s)) {
          { s with cacheAgeHours = computeCacheAge(now, s.lastSuccessAt) };
        }
      );
      generatedAt = now;
    };
  };

  // Return status for a single API, or null if not tracked
  public func getStatus(
    stats : Map.Map<Text, Types.ApiStatus>,
    apiName : Text,
  ) : ?Types.ApiStatus {
    let now = Time.now();
    switch (stats.get(apiName)) {
      case (?s) ?{ s with cacheAgeHours = computeCacheAge(now, s.lastSuccessAt) };
      case null null;
    };
  };

  // Reset stats for all APIs (admin operation)
  public func resetAll(stats : Map.Map<Text, Types.ApiStatus>) {
    stats.clear();
  };

  // Helper: compute hours since last success
  func computeCacheAge(now : Int, lastSuccessAt : Int) : Float {
    if (lastSuccessAt <= 0) return 0.0;
    let diffNs : Int = now - lastSuccessAt;
    if (diffNs <= 0) return 0.0;
    // diffNs is in nanoseconds; convert to hours
    let diffHoursFloat : Float = diffNs.toFloat() / 3_600_000_000_000.0;
    diffHoursFloat;
  };
};
