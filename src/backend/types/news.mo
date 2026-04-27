import Common "common";

/// News article and categorisation types.
module {
  /// Top-level topic categories for filtering farmer news.
  public type NewsCategory = {
    #schemes;
    #weather;
    #markets;
    #pestAlerts;
    #pestAlert;   // legacy alias — kept for seed data compatibility
    #government;
    #general;
  };

  /// A news article record stored in canister state.
  public type NewsArticle = {
    id          : Nat;
    title       : Text;
    summary     : Text;
    fullText    : Text;
    category    : NewsCategory;
    source      : Text;
    imageUrl    : Text;
    /// Unix milliseconds (Int) for sorting.
    publishedAt : Int;
    isRead      : Bool;
    /// AI-generated brief in the user's language.
    aiSummary   : Text;
    externalUrl : Text;
    timestamp   : Common.Timestamp;
  };

  /// Input for adding a new article (admin / HTTP outcall ingestion).
  public type CreateNewsInput = {
    title       : Text;
    summary     : Text;
    fullText    : Text;
    category    : NewsCategory;
    source      : Text;
    imageUrl    : Text;
    publishedAt : Int;
    aiSummary   : Text;
    externalUrl : Text;
  };
};
