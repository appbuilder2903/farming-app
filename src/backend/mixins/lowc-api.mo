import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Common "../types/common";
import LowcTypes "../types/lowc";
import LowcLib "../lib/lowc";

mixin (
  lowcRateWindows : Map.Map<Principal, LowcTypes.RateWindow>,
  lowcNonces      : Map.Map<Text, LowcTypes.IdempotencyEntry>,
  lowcRoles       : Map.Map<Principal, Common.Role>,
) {
  /// Single-call LOWC gate: rate + timestamp + idempotency.
  /// Pass nonce = "" to skip idempotency; pass timestamp = 0 to skip timestamp check.
  public shared ({ caller }) func checkIdempotency(
    nonce     : Text,
    timestamp : Int,
  ) : async { #ok : (); #err : LowcTypes.LowcError } {
    LowcLib.check(lowcRateWindows, lowcNonces, lowcRoles, caller, nonce, timestamp);
  };
};
