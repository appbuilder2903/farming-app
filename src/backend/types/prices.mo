import Common "common";

/// Mandi / commodity price types.
module {
  /// A single commodity price record from a specific mandi at a point in time.
  public type PriceRecord = {
    mandiId    : Text;
    mandiName  : Text;
    district   : Text;
    state      : Text;
    commodity  : Text;
    variety    : Text;
    minPrice   : Float;
    maxPrice   : Float;
    modalPrice : Float;
    /// Date string in YYYY-MM-DD format as reported by source.
    arrivalDate : Text;
    source     : Common.ApiSource;
    cachedAt   : Common.Timestamp;
  };

  /// Trend direction for a commodity at a mandi over multiple days.
  public type PriceTrendDirection = { #up; #down; #flat };

  /// Historical price trend for a commodity at a specific mandi.
  public type PriceTrend = {
    commodity : Text;
    mandiId   : Text;
    /// Modal prices ordered oldest-to-newest.
    prices    : [Float];
    /// Corresponding date labels (YYYY-MM-DD).
    dates     : [Text];
    trend     : PriceTrendDirection;
  };

  /// Metadata record for a physical APMC mandi / market.
  public type Mandi = {
    id       : Text;
    name     : Text;
    district : Text;
    state    : Text;
    lat      : Float;
    lng      : Float;
    phone    : Text;
    address  : Text;
  };

  /// Price anomaly detected when a commodity swings sharply.
  public type PriceAnomaly = {
    mandiId       : Text;
    commodity     : Text;
    previousPrice : Float;
    currentPrice  : Float;
    swingPercent  : Float;
    timestamp     : Common.Timestamp;
  };

  /// Input for manually recording/caching a price entry.
  public type CreatePriceInput = {
    mandiId    : Text;
    mandiName  : Text;
    district   : Text;
    state      : Text;
    commodity  : Text;
    variety    : Text;
    minPrice   : Float;
    maxPrice   : Float;
    modalPrice : Float;
    arrivalDate : Text;
    source     : Common.ApiSource;
  };
};
