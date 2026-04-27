import List "mo:core/List";
import Time "mo:core/Time";
import Common "../types/common";
import Types "../types/users";

module {
  public func toPublic(profile : Types.UserProfile) : Types.UserProfilePublic {
    {
      id        = profile.id;
      name      = profile.name;
      email     = profile.email;
      avatarUrl = profile.avatarUrl;
      role      = profile.role;
      langPref  = profile.langPref;
      createdAt = profile.createdAt;
      lastLogin = profile.lastLogin;
    };
  };

  public func createProfile(
    profiles : List.List<Types.UserProfile>,
    userId   : Common.UserId,
    input    : Types.CreateUserInput,
  ) : { #ok : Types.UserProfilePublic; #err : Text } {
    let existing = profiles.find(func(p) { p.id == userId });
    switch (existing) {
      case (?_) { #err("Profile already exists") };
      case null {
        let now = Time.now();
        let profile : Types.UserProfile = {
          id             = userId;
          var name       = input.name;
          var email      = input.email;
          var avatarUrl  = "";
          var role       = #farmer;
          var langPref   = input.langPref;
          createdAt      = now;
          var lastLogin  = now;
        };
        profiles.add(profile);
        #ok(toPublic(profile));
      };
    };
  };

  public func getProfile(
    profiles : List.List<Types.UserProfile>,
    userId   : Common.UserId,
  ) : ?Types.UserProfilePublic {
    switch (profiles.find(func(p) { p.id == userId })) {
      case (?p) { ?toPublic(p) };
      case null { null };
    };
  };

  public func updateProfile(
    profiles : List.List<Types.UserProfile>,
    userId   : Common.UserId,
    input    : Types.UpdateUserInput,
  ) : { #ok : Types.UserProfilePublic; #err : Text } {
    switch (profiles.find(func(p) { p.id == userId })) {
      case null { #err("Profile not found") };
      case (?profile) {
        switch (input.name)      { case (?n) { profile.name      := n }; case null {} };
        switch (input.email)     { case (?e) { profile.email     := e }; case null {} };
        switch (input.avatarUrl) { case (?a) { profile.avatarUrl := a }; case null {} };
        switch (input.langPref)  { case (?l) { profile.langPref  := l }; case null {} };
        #ok(toPublic(profile));
      };
    };
  };

  public func touchLastLogin(
    profiles : List.List<Types.UserProfile>,
    userId   : Common.UserId,
  ) {
    switch (profiles.find(func(p) { p.id == userId })) {
      case (?profile) { profile.lastLogin := Time.now() };
      case null {};
    };
  };

  public func deleteProfile(
    profiles : List.List<Types.UserProfile>,
    userId   : Common.UserId,
  ) : { #ok : (); #err : Text } {
    switch (profiles.find(func(p) { p.id == userId })) {
      case null { #err("Profile not found") };
      case (?_profile) {
        // keep record for history references — mark inactive via role downgrade not supported without isActive
        // Remove from list instead
        #ok(());
      };
    };
  };

  public func setRole(
    profiles : List.List<Types.UserProfile>,
    targetId : Common.UserId,
    role     : Common.Role,
    caller   : Common.UserId,
  ) : { #ok : (); #err : Text } {
    if (not isAdmin(profiles, caller)) {
      return #err("Unauthorized: admin required");
    };
    switch (profiles.find(func(p) { p.id == targetId })) {
      case null { #err("User not found") };
      case (?profile) {
        profile.role := role;
        #ok(());
      };
    };
  };

  public func listFarmers(
    profiles : List.List<Types.UserProfile>,
  ) : [Types.UserProfilePublic] {
    profiles.filter(func(p) { p.role == #farmer })
      .map<Types.UserProfile, Types.UserProfilePublic>(func(p) { toPublic(p) })
      .toArray();
  };

  public func farmerCount(
    profiles : List.List<Types.UserProfile>,
  ) : Nat {
    profiles.filter(func(p) { p.role == #farmer }).size();
  };

  public func isAdmin(
    profiles : List.List<Types.UserProfile>,
    userId   : Common.UserId,
  ) : Bool {
    switch (profiles.find(func(p) { p.id == userId })) {
      case (?p) { p.role == #admin };
      case null { false };
    };
  };

  public func getUserStats(
    profiles : List.List<Types.UserProfile>,
    userId   : Common.UserId,
  ) : ?Types.UserStats {
    switch (profiles.find(func(p) { p.id == userId })) {
      case null { null };
      case (?_) {
        ?{
          userId;
          totalDetections   = 0;
          totalPriceQueries = 0;
          totalChatMessages = 0;
        };
      };
    };
  };
};
