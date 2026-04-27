import Time "mo:core/Time";

/// Cross-cutting types shared across all Argi Ai domains.
module {
  /// Unique identifier for a user — their Internet Identity principal.
  public type UserId = Principal;

  /// Nanosecond timestamp (Int, as returned by Time.now()).
  public type Timestamp = Time.Time;

  /// Platform roles: farmer, admin, or unauthenticated guest.
  public type Role = { #farmer; #admin; #guest };

  /// Generic paginated result wrapper.
  public type Page<T> = {
    items    : [T];
    total    : Nat;
    page     : Nat;
    pageSize : Nat;
  };

  /// Enumeration of all external data sources used in Argi Ai.
  /// Enables provenance tracking and API health monitoring.
  public type ApiSource = {
    // AI / LLM
    #gemini;
    #openai;
    #groq;
    #openrouter;
    #perplexity;
    #bytez;
    #oxlo;
    #longcat;
    // Crop disease / plant detection
    #cropHealth;
    #plantnet;
    #plantId;
    #inaturalist;
    // Weather
    #openMeteo;
    #openWeatherMap;
    #weatherbit;
    #tomorrowIo;
    #visualCrossing;
    #imd;
    // Mandi / market prices
    #agmarknet;
    #enam;
    #dataGovIn;
    #apeda;
    #worldBank;
    #alphaVantage;
    // Satellite / soil
    #farmonaut;
    #nasaEarthdata;
    #sentinelHub;
    #isroBhuvan;
    #soilGrids;
    // News / government
    #newsApi;
    #gnews;
    #googleNews;
    #pibRss;
    #myGov;
    #pmKisan;
    // Translation / voice
    #bhashini;
    #googleTranslate;
    #indicTrans2;
    #libretranslate;
    // Maps
    #googleMaps;
    #openStreetMap;
    // Fallback / unknown
    #unknown;
  };

  /// Generic cache entry — wraps any value with a staleness expiry.
  public type CacheEntry<T> = {
    value     : T;
    cachedAt  : Timestamp;
    expiresAt : Timestamp;
  };
};
