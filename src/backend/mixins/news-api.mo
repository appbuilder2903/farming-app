import List "mo:core/List";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import IcHttp "mo:caffeineai-http-outcalls/outcall";
import Types "../types/news";
import UTypes "../types/users";
import NewsLib "../lib/news";
import UserLib "../lib/users";

mixin (
  articles   : List.List<Types.NewsArticle>,
  profiles   : List.List<UTypes.UserProfile>,
  nextNewsId : Nat,
) {
  public query func newsTransform(input : IcHttp.TransformationInput) : async IcHttp.TransformationOutput {
    IcHttp.transform(input);
  };

  func _newsExtractField(json : Text, field : Text) : Text {
    let needle = "\"" # field # "\":\"";
    let parts  = json.split(#text needle).toArray();
    if (parts.size() < 2) return "";
    let after = parts[1];
    let unescaped = after.replace(#text "\\\"", "\u{FFFE}");
    let inner = unescaped.split(#text "\"").toArray();
    let raw = if (inner.size() > 0) inner[0] else "";
    raw.replace(#text "\u{FFFE}", "\"");
  };

  func _extractTitle(seg : Text) : Text {
    let unescaped = seg.replace(#text "\\\"", "\u{FFFE}");
    let inner = unescaped.split(#text "\"").toArray();
    let raw = if (inner.size() > 0) inner[0] else "";
    raw.replace(#text "\u{FFFE}", "\"");
  };

  func _parseNewsApi(json : Text) : [(Text, Text, Text, Text, Text, Text)] {
    let result = List.empty<(Text, Text, Text, Text, Text, Text)>();
    let segments = json.split(#text "\"title\":\"").toArray();
    var i = 1;
    while (i < segments.size()) {
      let seg   = segments[i];
      let title = _extractTitle(seg);
      let src   = _newsExtractField(seg, "name");
      let desc  = _newsExtractField(seg, "description");
      let url   = _newsExtractField(seg, "url");
      let img   = _newsExtractField(seg, "urlToImage");
      let pub   = _newsExtractField(seg, "publishedAt");
      if (not title.isEmpty() and not url.isEmpty()) {
        result.add((title, src, desc, url, img, pub));
      };
      i += 1;
    };
    result.toArray();
  };

  func _parseGNews(json : Text) : [(Text, Text, Text, Text, Text, Text)] {
    let result = List.empty<(Text, Text, Text, Text, Text, Text)>();
    let segments = json.split(#text "\"title\":\"").toArray();
    var i = 1;
    while (i < segments.size()) {
      let seg   = segments[i];
      let title = _extractTitle(seg);
      let src   = _newsExtractField(seg, "name");
      let desc  = _newsExtractField(seg, "description");
      let url   = _newsExtractField(seg, "url");
      let img   = _newsExtractField(seg, "image");
      let pub   = _newsExtractField(seg, "publishedAt");
      if (not title.isEmpty() and not url.isEmpty()) {
        result.add((title, src, desc, url, img, pub));
      };
      i += 1;
    };
    result.toArray();
  };

  func _classifyCategory(title : Text, description : Text) : Types.NewsCategory {
    let text = title.toLower() # " " # description.toLower();
    if (text.contains(#text "scheme") or text.contains(#text "yojana") or text.contains(#text "subsidy") or text.contains(#text "kisan") or text.contains(#text "insurance") or text.contains(#text "government") or text.contains(#text "ministry") or text.contains(#text "policy")) {
      #schemes;
    } else if (text.contains(#text "pest") or text.contains(#text "disease") or text.contains(#text "insect") or text.contains(#text "locust") or text.contains(#text "blight") or text.contains(#text "aphid") or text.contains(#text "crop damage")) {
      #pestAlerts;
    } else if (text.contains(#text "weather") or text.contains(#text "rain") or text.contains(#text "monsoon") or text.contains(#text "flood") or text.contains(#text "drought") or text.contains(#text "temperature")) {
      #weather;
    } else if (text.contains(#text "price") or text.contains(#text "mandi") or text.contains(#text "market") or text.contains(#text "msp") or text.contains(#text "onion") or text.contains(#text "wheat")) {
      #markets;
    } else {
      #general;
    };
  };

  func _mergeArticles(rawArticles : [(Text, Text, Text, Text, Text, Text)]) : Nat {
    var added = 0;
    for ((title, source, description, url, imageUrl, _pub) in rawArticles.values()) {
      let category = _classifyCategory(title, description);
      let input : Types.CreateNewsInput = {
        title;
        summary   = description;
        fullText  = description;
        category;
        source    = if (source.isEmpty()) "News" else source;
        imageUrl  = if (imageUrl.isEmpty()) "https://images.unsplash.com/photo-1586771107445-d3ca888129ce?w=400" else imageUrl;
        publishedAt = Time.now();
        aiSummary   = description;
        externalUrl = url;
      };
      switch (NewsLib.upsertNews(articles, nextNewsId + articles.size(), input)) {
        case (#ok(_)) { added += 1 };
        case (#err(_)) {};
      };
    };
    added;
  };

  public shared ({ caller }) func upsertArticle(
    input : Types.CreateNewsInput
  ) : async { #ok : Types.NewsArticle; #err : Text } {
    if (not UserLib.isAdmin(profiles, caller)) {
      return #err("Unauthorized: admin required");
    };
    NewsLib.upsertArticle(articles, nextNewsId + articles.size(), input);
  };

  public shared ({ caller }) func upsertNews(
    input : Types.CreateNewsInput
  ) : async { #ok : Types.NewsArticle; #err : Text } {
    if (not UserLib.isAdmin(profiles, caller)) {
      return #err("Unauthorized: admin required");
    };
    NewsLib.upsertNews(articles, nextNewsId + articles.size(), input);
  };

  public query func getNewsByCategory(category : Types.NewsCategory) : async [Types.NewsArticle] {
    NewsLib.queryByCategory(articles, category);
  };

  public query func getAllNews() : async [Types.NewsArticle] {
    NewsLib.listAll(articles);
  };

  public query ({ caller = _ }) func getLatestNews() : async [Types.NewsArticle] {
    NewsLib.getLatestNews(articles);
  };

  public query ({ caller = _ }) func getNewsBySource(source : Text) : async [Types.NewsArticle] {
    NewsLib.getNewsBySource(articles, source);
  };

  public shared ({ caller = _ }) func fetchLiveNews() : async { #ok : Nat; #err : Text } {
    var totalAdded = 0;
    var anySuccess = false;

    // Baked-in keys
    let newsApiKey  : Text = "NEWS_API_KEY";   // replace with real key when available
    let gnewsApiKey : Text = "GNEWS_API_KEY";  // replace with real key when available

    if (not newsApiKey.isEmpty() and newsApiKey != "NEWS_API_KEY") {
      let newsUrl = "https://newsapi.org/v2/everything?q=farming+india+agriculture&language=en&pageSize=20&apiKey=" # newsApiKey;
      try {
        let responseText = await IcHttp.httpGetRequest(newsUrl, [], newsTransform);
        let parsed = _parseNewsApi(responseText);
        let added  = _mergeArticles(parsed);
        totalAdded += added;
        anySuccess := true;
      } catch (_) {};
    };

    if (not gnewsApiKey.isEmpty() and gnewsApiKey != "GNEWS_API_KEY") {
      let gnewsUrl = "https://gnews.io/api/v4/search?q=agriculture+india+farmer&lang=en&max=20&token=" # gnewsApiKey;
      try {
        let responseText = await IcHttp.httpGetRequest(gnewsUrl, [], newsTransform);
        let parsed = _parseGNews(responseText);
        let added  = _mergeArticles(parsed);
        totalAdded += added;
        anySuccess := true;
      } catch (_) {};
    };

    if (anySuccess) { #ok(totalAdded) }
    else { #err("Live news fetch unavailable. Showing cached articles.") };
  };
};
