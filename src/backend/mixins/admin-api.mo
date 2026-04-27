import List "mo:core/List";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Common "../types/common";
import UTypes "../types/users";
import DTypes "../types/detections";
import PTypes "../types/prices";
import LowcTypes "../types/lowc";
import UserLib "../lib/users";
import DetectionLib "../lib/detections";
import PriceLib "../lib/prices";
import LowcLib "../lib/lowc";

mixin (
  profiles        : List.List<UTypes.UserProfile>,
  history         : List.List<DTypes.DetectionEntry>,
  priceCache      : List.List<PTypes.PriceRecord>,
  lowcRateWindows : Map.Map<Principal, LowcTypes.RateWindow>,
  lowcNonces      : Map.Map<Text, LowcTypes.IdempotencyEntry>,
  lowcRoles       : Map.Map<Principal, Common.Role>,
) {
  func _adminLowcCheck(caller : Principal, nonce : Text, timestamp : Int) : ?Text {
    switch (LowcLib.check(lowcRateWindows, lowcNonces, lowcRoles, caller, nonce, timestamp)) {
      case (#ok(())) null;
      case (#err(#RateLimitExceeded))   ?("Please wait a moment before trying again");
      case (#err(#DuplicateRequest))    ?("Duplicate request detected");
      case (#err(#TimestampOutOfRange)) ?("Request timestamp is out of range");
      case (#err(#Unauthorized))        ?("Unauthorized");
    };
  };

  public query ({ caller }) func adminGetStats() : async {
    farmerCount    : Nat;
    detectionCount : Nat;
  } {
    if (not UserLib.isAdmin(profiles, caller)) {
      return { farmerCount = 0; detectionCount = 0 };
    };
    {
      farmerCount    = UserLib.farmerCount(profiles);
      detectionCount = DetectionLib.totalCount(history);
    };
  };

  public query ({ caller }) func adminListFarmers() : async [UTypes.UserProfilePublic] {
    if (not UserLib.isAdmin(profiles, caller)) { return [] };
    UserLib.listFarmers(profiles);
  };

  public shared ({ caller }) func adminSetRole(
    targetId  : Common.UserId,
    role      : Common.Role,
    nonce     : Text,
    timestamp : Int,
  ) : async { #ok : (); #err : Text } {
    switch (_adminLowcCheck(caller, nonce, timestamp)) {
      case (?e) { return #err(e) };
      case null {};
    };
    // TOCTTOU: re-verify admin role after idempotency check
    if (not UserLib.isAdmin(profiles, caller)) {
      return #err("Unauthorized: admin required");
    };
    let result = UserLib.setRole(profiles, targetId, role, caller);
    // Sync updated role into LOWC role map
    switch (result) {
      case (#ok(())) { lowcRoles.add(targetId, role) };
      case (#err(_)) {};
    };
    result;
  };

  public query ({ caller }) func adminGetAnomalies() : async [PTypes.PriceAnomaly] {
    if (not UserLib.isAdmin(profiles, caller)) { return [] };
    PriceLib.detectAnomalies(priceCache);
  };

  public query ({ caller }) func adminGetAllDetections(
    page     : Nat,
    pageSize : Nat,
  ) : async Common.Page<DTypes.DetectionEntry> {
    if (not UserLib.isAdmin(profiles, caller)) {
      return { items = []; total = 0; page = 0; pageSize = 10 };
    };
    DetectionLib.queryDetections(history, {
      userId = null; cropName = null; detectionType = null; page; pageSize;
    });
  };
};
