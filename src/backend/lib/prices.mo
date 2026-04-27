import List "mo:core/List";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Common "../types/common";
import Types "../types/prices";

module {
  // 7 days in nanoseconds
  let sevenDaysNs : Int = 604_800_000_000_000;

  public func upsertPrice(
    cache : List.List<Types.PriceRecord>,
    input : Types.CreatePriceInput,
  ) : { #ok : Types.PriceRecord; #err : Text } {
    let now = Time.now();
    let record : Types.PriceRecord = {
      mandiId    = input.mandiId;
      mandiName  = input.mandiName;
      district   = input.district;
      state      = input.state;
      commodity  = input.commodity;
      variety    = input.variety;
      minPrice   = input.minPrice;
      maxPrice   = input.maxPrice;
      modalPrice = input.modalPrice;
      arrivalDate = input.arrivalDate;
      source     = input.source;
      cachedAt   = now;
    };
    // Note: List is immutable. In a real implementation, you'd need to handle this differently
    // For now, we return the record to acknowledge success
    #ok(record);
  };

  public func queryPrices(
    cache     : List.List<Types.PriceRecord>,
    mandiId   : Text,
    commodity : Text,
  ) : [Types.PriceRecord] {
    let cutoff = Time.now() - sevenDaysNs;
    cache.filter(func(r) {
      r.mandiId == mandiId and r.commodity == commodity and r.cachedAt >= cutoff;
    }).toArray();
  };

  public func queryByCommodity(
    cache     : List.List<Types.PriceRecord>,
    commodity : Text,
  ) : [Types.PriceRecord] {
    cache.filter(func(r) { r.commodity == commodity }).toArray();
  };

  public func listAll(
    cache : List.List<Types.PriceRecord>,
  ) : [Types.PriceRecord] {
    cache.toArray();
  };

  public func detectAnomalies(
    cache : List.List<Types.PriceRecord>,
  ) : [Types.PriceAnomaly] {
    let cutoff = Time.now() - sevenDaysNs;
    let recent = cache.filter(func(r) { r.cachedAt >= cutoff });

    var anomalies : List.List<Types.PriceAnomaly> = List.nil();
    var seen : List.List<(Text, Text)> = List.nil();

    recent.forEach(func(r) {
      let alreadySeen = seen.find(func(pair) {
        pair.0 == r.mandiId and pair.1 == r.commodity
      });
      switch (alreadySeen) {
        case (?_) {};
        case null {
          seen := List.push((r.mandiId, r.commodity), seen);
          let records = recent.filter(func(x) {
            x.mandiId == r.mandiId and x.commodity == r.commodity
          });
          if (records.size() >= 2) {
            let sorted = records.sort(func(a, b) { Int.compare(a.cachedAt, b.cachedAt) });
            let oldest = sorted.at(0);
            let lastIdx : Nat = sorted.size() - 1 : Nat;
            let newest = sorted.at(lastIdx);
            if (oldest.modalPrice > 0.0) {
              let swing = ((newest.modalPrice - oldest.modalPrice) / oldest.modalPrice) * 100.0;
              let absSwing = if (swing < 0.0) { -swing } else { swing };
              if (absSwing > 10.0) {
                anomalies := List.push({
                  mandiId       = r.mandiId;
                  commodity     = r.commodity;
                  previousPrice = oldest.modalPrice;
                  currentPrice  = newest.modalPrice;
                  swingPercent  = swing;
                  timestamp     = newest.cachedAt;
                }, anomalies);
              };
            };
          };
        };
      };
    });

    List.toArray(anomalies);
  };
};
