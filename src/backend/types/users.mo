import Common "common";

/// User profile and account management types.
module {
  /// Mutable internal user profile stored in canister state.
  public type UserProfile = {
    id         : Common.UserId;
    var name   : Text;
    var email  : Text;
    var avatarUrl : Text;
    var role   : Common.Role;
    /// BCP-47 language tag, e.g. "hi", "ta", "en".
    var langPref : Text;
    createdAt  : Common.Timestamp;
    var lastLogin : Common.Timestamp;
  };

  /// Immutable, shared-safe public projection of UserProfile.
  public type UserProfilePublic = {
    id        : Common.UserId;
    name      : Text;
    email     : Text;
    avatarUrl : Text;
    role      : Common.Role;
    langPref  : Text;
    createdAt : Common.Timestamp;
    lastLogin : Common.Timestamp;
  };

  /// Aggregated activity statistics for a user.
  public type UserStats = {
    userId           : Common.UserId;
    totalDetections  : Nat;
    totalPriceQueries : Nat;
    totalChatMessages : Nat;
  };

  /// Input for first-time profile creation.
  public type CreateUserInput = {
    name     : Text;
    email    : Text;
    langPref : Text;
  };

  /// Partial update input — all fields optional.
  public type UpdateUserInput = {
    name      : ?Text;
    email     : ?Text;
    avatarUrl : ?Text;
    langPref  : ?Text;
  };
};
