import Map "mo:core/Map";
import List "mo:core/List";
import AHTypes "../types/api-health";
import UTypes "../types/users";
import ApiHealthLib "../lib/api-health";
import UserLib "../lib/users";

mixin (
  apiStats : Map.Map<Text, AHTypes.ApiStatus>,
  profiles : List.List<UTypes.UserProfile>,
) {
  // Record a successful API call (authenticated callers only)
  public shared ({ caller }) func recordApiSuccess(
    apiName : Text,
    responseMs : Nat,
  ) : async () {
    if (caller.isAnonymous()) {
      return;
    };
    ApiHealthLib.recordSuccess(apiStats, apiName, responseMs);
  };

  // Record a failed API call (authenticated callers only)
  public shared ({ caller }) func recordApiError(apiName : Text) : async () {
    if (caller.isAnonymous()) {
      return;
    };
    ApiHealthLib.recordError(apiStats, apiName);
  };

  // Get full health report for all tracked APIs (authenticated)
  public query ({ caller }) func getApiHealthReport() : async AHTypes.ApiHealthReport {
    if (caller.isAnonymous()) {
      return { statuses = []; generatedAt = 0 };
    };
    ApiHealthLib.getReport(apiStats);
  };

  // Get status for a single API by name
  public query func getApiStatus(apiName : Text) : async ?AHTypes.ApiStatus {
    ApiHealthLib.getStatus(apiStats, apiName);
  };

  // Admin: reset all API stats
  public shared ({ caller }) func resetApiStats() : async { #ok : (); #err : Text } {
    if (not UserLib.isAdmin(profiles, caller)) {
      return #err("Unauthorized: admin only");
    };
    ApiHealthLib.resetAll(apiStats);
    #ok(());
  };
};
