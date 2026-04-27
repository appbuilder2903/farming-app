import Map "mo:core/Map";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Common "../types/common";
import Types "../types/lowc";

module {
  // ── Constants ────────────────────────────────────────────────────────────────
  let WINDOW_NS   : Int = 60_000_000_000;   // 1-minute sliding window  (60  * 1_000_000_000)
  let TTL_NS      : Int = 300_000_000_000;  // 5-minute nonce TTL       (300 * 1_000_000_000)
  let TS_SKEW_NS  : Int = 60_000_000_000;   // ±60-second tolerance     (60  * 1_000_000_000)

  let RATE_FARMER : Nat = 100;
  let RATE_ADMIN  : Nat = 500;
  let RATE_GUEST  : Nat = 200;

  // ── Helpers ──────────────────────────────────────────────────────────────────

  func limitForRole(role : Common.Role) : Nat {
    switch role {
      case (#admin)  RATE_ADMIN;
      case (#farmer) RATE_FARMER;
      case (#guest)  RATE_GUEST;
    };
  };

  /// Returns the role of caller from the profiles map. Defaults to #guest if absent.
  func roleOf(
    profiles : Map.Map<Principal, Common.Role>,
    caller   : Principal,
  ) : Common.Role {
    switch (profiles.get(caller)) {
      case (?r) r;
      case null #guest;
    };
  };

  // ── Nonce cleanup ─────────────────────────────────────────────────────────────

  /// Remove all nonce entries older than TTL_NS. Called before every duplicate check.
  public func purgeExpiredNonces(
    nonces : Map.Map<Text, Types.IdempotencyEntry>,
  ) {
    let now = Time.now();
    let expired = nonces.entries()
      .filter(func((_, entry) : (Text, Types.IdempotencyEntry)) : Bool {
        now - entry.createdAt > TTL_NS
      })
      .map(func((k, _ : Types.IdempotencyEntry) : (Text, Types.IdempotencyEntry)) : Text = k)
      .toArray();
    for (key in expired.values()) {
      nonces.remove(key);
    };
  };

  // ── Rate limiting ─────────────────────────────────────────────────────────────

  /// Check (and increment) the request rate for `caller`.
  /// Returns #err(#RateLimitExceeded) if the window count exceeds the role limit.
  public func checkRate(
    rateWindows : Map.Map<Principal, Types.RateWindow>,
    profiles    : Map.Map<Principal, Common.Role>,
    caller      : Principal,
  ) : { #ok; #err : Types.LowcError } {
    let now   = Time.now();
    let role  = roleOf(profiles, caller);
    let limit = limitForRole(role);

    switch (rateWindows.get(caller)) {
      case null {
        // First request from this caller — create window
        rateWindows := Map.put(rateWindows, Principal.hash(caller), caller, caller, { var count = 1; var windowStart = now });
        #ok;
      };
      case (?window) {
        if (now - window.windowStart > WINDOW_NS) {
          // Window expired — reset
          window.windowStart := now;
          window.count := 1;
          #ok;
        } else if (window.count >= limit) {
          #err(#RateLimitExceeded);
        } else {
          window.count += 1;
          #ok;
        };
      };
    };
  };

  // ── Timestamp validation ──────────────────────────────────────────────────────

  /// Validate that `timestamp` (nanoseconds, Int) is within ±60 s of now.
  /// Pass `timestamp = 0` to skip this check.
  public func checkTimestamp(timestamp : Int) : { #ok; #err : Types.LowcError } {
    if (timestamp == 0) return #ok;
    let now  = Time.now();
    let diff = now - timestamp;
    let absDiff = if (diff < 0) -diff else diff;
    if (absDiff > TS_SKEW_NS) #err(#TimestampOutOfRange) else #ok;
  };

  // ── Idempotency ───────────────────────────────────────────────────────────────

  /// Check that `nonce` has not been seen within the TTL window for `caller`.
  /// If it is new, record it and return #ok. If duplicate, return #err.
  /// Passing an empty nonce ("") skips the idempotency check entirely.
  public func checkIdempotency(
    nonces : Map.Map<Text, Types.IdempotencyEntry>,
    caller : Principal,
    nonce  : Text,
  ) : { #ok; #err : Types.LowcError } {
    if (nonce.isEmpty()) return #ok;

    purgeExpiredNonces(nonces);

    // Scope nonce to caller so different callers can reuse same nonce string
    let key = caller.toText() # ":" # nonce;
    switch (nonces.get(key)) {
      case (?_) { #err(#DuplicateRequest) };
      case null {
        nonces := Map.put(nonces, Text.hash(key), key, key, {
          nonce;
          callerPrincipal = caller;
          createdAt = Time.now();
        });
        #ok;
      };
    };
  };

  // ── Combined check ────────────────────────────────────────────────────────────

  /// Run rate → timestamp → idempotency checks in order.
  /// Returns #ok(()) on pass, #err(LowcError) on first failure.
  public func check(
    rateWindows : Map.Map<Principal, Types.RateWindow>,
    nonces      : Map.Map<Text, Types.IdempotencyEntry>,
    profiles    : Map.Map<Principal, Common.Role>,
    caller      : Principal,
    nonce       : Text,
    timestamp   : Int,
  ) : { #ok : (); #err : Types.LowcError } {
    switch (checkRate(rateWindows, profiles, caller)) {
      case (#err(e)) { return #err(e) };
      case (#ok) {};
    };
    switch (checkTimestamp(timestamp)) {
      case (#err(e)) { return #err(e) };
      case (#ok) {};
    };
    switch (checkIdempotency(nonces, caller, nonce)) {
      case (#err(e)) { #err(e) };
      case (#ok) { #ok(()) };
    };
  };
};
