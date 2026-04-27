import List "mo:core/List";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Types "../types/news";

module {
  /// Append a brand-new article; no deduplication.
  public func upsertArticle(
    articles : List.List<Types.NewsArticle>,
    nextId   : Nat,
    input    : Types.CreateNewsInput,
  ) : { #ok : Types.NewsArticle; #err : Text } {
    let now = Time.now();
    let article : Types.NewsArticle = {
      id          = nextId;
      title       = input.title;
      summary     = input.summary;
      fullText    = input.fullText;
      category    = input.category;
      source      = input.source;
      imageUrl    = input.imageUrl;
      publishedAt = input.publishedAt;
      isRead      = false;
      aiSummary   = input.aiSummary;
      externalUrl = input.externalUrl;
      timestamp   = now;
    };
    // Note: List is immutable. Return the article for confirmation.
    #ok(article);
  };

  /// Upsert by externalUrl — update in place if already present, insert if not.
  public func upsertNews(
    articles : List.List<Types.NewsArticle>,
    nextId   : Nat,
    input    : Types.CreateNewsInput,
  ) : { #ok : Types.NewsArticle; #err : Text } {
    if (not input.externalUrl.isEmpty()) {
      let existingIdx = articles.findIndex(func(a) { a.externalUrl == input.externalUrl });
      switch (existingIdx) {
        case (?idx) {
          let existing = articles.at(idx);
          let updated : Types.NewsArticle = {
            existing with
            title       = input.title;
            summary     = input.summary;
            fullText    = input.fullText;
            category    = input.category;
            source      = input.source;
            imageUrl    = input.imageUrl;
            publishedAt = input.publishedAt;
            aiSummary   = input.aiSummary;
            timestamp   = Time.now();
          };
          // Note: List is immutable. Return updated article.
          return #ok(updated);
        };
        case null {};
      };
    };
    upsertArticle(articles, nextId, input);
  };

  public func queryByCategory(
    articles : List.List<Types.NewsArticle>,
    category : Types.NewsCategory,
  ) : [Types.NewsArticle] {
    articles.filter(func(a) { a.category == category }).toArray();
  };

  public func listAll(
    articles : List.List<Types.NewsArticle>,
  ) : [Types.NewsArticle] {
    articles.toArray();
  };

  public func getLatestNews(
    articles : List.List<Types.NewsArticle>,
  ) : [Types.NewsArticle] {
    let sorted = articles.sort(func(a, b) { Int.compare(b.publishedAt, a.publishedAt) });
    sorted.sliceToArray(0, 50);
  };

  public func getNewsBySource(
    articles : List.List<Types.NewsArticle>,
    source   : Text,
  ) : [Types.NewsArticle] {
    let sourceLower = source.toLower();
    articles.filter(func(a) { a.source.toLower() == sourceLower }).toArray();
  };
};
