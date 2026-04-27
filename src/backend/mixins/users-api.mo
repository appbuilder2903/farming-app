import List "mo:core/List";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Common "../types/common";
import Types "../types/users";
import LowcTypes "../types/lowc";
import UserLib "../lib/users";
import LowcLib "../lib/lowc";

mixin (
  profiles        : List.List<Types.UserProfile>,
  lowcRateWindows : Map.Map<Principal, LowcTypes.RateWindow>,
  lowcNonces      : Map.Map<Text, LowcTypes.IdempotencyEntry>,
  lowcRoles       : Map.Map<Principal, Common.Role>,
) {
  func _usersLowcCheck(caller : Principal, nonce : Text, timestamp : Int) : ?Text {
    switch (LowcLib.check(lowcRateWindows, lowcNonces, lowcRoles, caller, nonce, timestamp)) {
      case (#ok(())) null;
      case (#err(#RateLimitExceeded))   ?("Please wait a moment before trying again");
      case (#err(#DuplicateRequest))    ?("Duplicate request detected");
      case (#err(#TimestampOutOfRange)) ?("Request timestamp is out of range");
      case (#err(#Unauthorized))        ?("Unauthorized");
    };
  };

  public shared ({ caller }) func createProfile(
    input     : Types.CreateUserInput,
    nonce     : Text,
    timestamp : Int,
  ) : async { #ok : Types.UserProfilePublic; #err : Text } {
    switch (_usersLowcCheck(caller, nonce, timestamp)) {
      case (?e) { return #err(e) };
      case null {};
    };
    let result = UserLib.createProfile(profiles, caller, input);
    // Sync role to LOWC role map after create
    switch (result) {
      case (#ok(p)) { lowcRoles.add(caller, p.role) };
      case (#err(_)) {};
    };
    result;
  };

  public query ({ caller }) func getMyProfile() : async ?Types.UserProfilePublic {
    UserLib.getProfile(profiles, caller);
  };

  public query func getProfile(userId : Common.UserId) : async ?Types.UserProfilePublic {
    UserLib.getProfile(profiles, userId);
  };

  public shared ({ caller }) func updateMyProfile(
    input     : Types.UpdateUserInput,
    nonce     : Text,
    timestamp : Int,
  ) : async { #ok : Types.UserProfilePublic; #err : Text } {
    switch (_usersLowcCheck(caller, nonce, timestamp)) {
      case (?e) { return #err(e) };
      case null {};
    };
    UserLib.updateProfile(profiles, caller, input);
  };

  public shared ({ caller }) func deleteMyProfile(
    nonce     : Text,
    timestamp : Int,
  ) : async { #ok : (); #err : Text } {
    switch (_usersLowcCheck(caller, nonce, timestamp)) {
      case (?e) { return #err(e) };
      case null {};
    };
    UserLib.deleteProfile(profiles, caller);
  };

  public query ({ caller }) func getMyStats() : async ?Types.UserStats {
    UserLib.getUserStats(profiles, caller);
  };
};
