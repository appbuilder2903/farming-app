import Common "common";

/// API health monitoring types.
module {
  /// Operational status of an external API.
  public type ApiStatusEnum = { #ok; #degraded; #down };

  /// Per-API health record stored in the canister.
  public type ApiHealthRecord = {
    apiName       : Text;
    status        : ApiStatusEnum;
    latencyMs     : Nat;
    errorCount24h : Nat;
    lastChecked   : Common.Timestamp;
    /// Age of cached data in seconds.
    cacheAge      : Nat;
  };

  /// Aggregated health summary across all monitored APIs.
  public type ApiHealthSummary = {
    records      : [ApiHealthRecord];
    totalApis    : Nat;
    healthyApis  : Nat;
    degradedApis : Nat;
    downApis     : Nat;
    generatedAt  : Common.Timestamp;
  };

  // ── Legacy alias (used in main.mo and existing lib) ──
  public type ApiStatus = {
    apiName        : Text;
    isActive       : Bool;
    lastSuccessAt  : Int;
    lastErrorAt    : Int;
    errorCount     : Nat;
    avgResponseMs  : Nat;
    cacheAgeHours  : Float;
  };

  public type ApiHealthReport = {
    statuses    : [ApiStatus];
    generatedAt : Int;
  };
};
