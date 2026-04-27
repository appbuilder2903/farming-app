import Common "common";

/// LOWC / LOIC protection types — rate limiting, nonce validation, idempotency.
module {
  /// Tracks per-caller request rate within a sliding 1-minute window.
  public type RateWindow = {
    var count       : Nat;
    var windowStart : Common.Timestamp;
  };

  /// Records a used idempotency nonce to prevent duplicate write execution.
  public type IdempotencyEntry = {
    nonce            : Text;
    callerPrincipal  : Principal;
    createdAt        : Common.Timestamp;
  };

  /// Errors returned by LOWC checks — cover all four protection axes.
  public type LowcError = {
    #RateLimitExceeded;
    #DuplicateRequest;
    #TimestampOutOfRange;
    #Unauthorized;
  };

  /// Sliding-window rate record (alias used in some lib functions).
  public type NonceEntry = IdempotencyEntry;

  /// Per-endpoint protection telemetry — useful for admin dashboards.
  public type LowcMetric = {
    endpoint       : Text;
    blockedCount   : Nat;
    rateLimitCount : Nat;
    duplicateCount : Nat;
    timestamp      : Common.Timestamp;
  };

  /// Idempotency record with stored result for replay-safe responses.
  public type IdempotencyRecord = {
    key       : Text;
    userId    : Common.UserId;
    /// Serialised result stored as JSON text.
    result    : Text;
    createdAt : Common.Timestamp;
  };
};
