import Common "common";

/// Pest detection and treatment types.
module {
  /// How severe the pest infestation is.
  public type PestSeverity = { #dangerous; #moderate; #mild };

  /// A persisted pest detection record.
  public type PestEntry = {
    id              : Nat;
    userId          : Common.UserId;
    imageUrl        : Text;
    pestName        : Text;
    severity        : PestSeverity;
    /// Organic / bio-control options.
    organicTreatment  : [Text];
    /// Chemical pesticide options.
    chemicalTreatment : [Text];
    /// Recommended spray schedule (e.g. "Every 7 days for 3 weeks").
    spraySchedule   : Text;
    source          : Common.ApiSource;
    timestamp       : Common.Timestamp;
  };

  /// Structured AI result for a pest analysis call.
  public type PestResult = {
    pestName          : Text;
    confidence        : Float;
    severity          : PestSeverity;
    organicTreatment  : [Text];
    chemicalTreatment : [Text];
    spraySchedule     : Text;
    sourceApiUsed     : Common.ApiSource;
    error             : ?Text;
  };

  /// Input when saving a detection result to history.
  public type CreatePestInput = {
    imageUrl          : Text;
    pestName          : Text;
    severity          : PestSeverity;
    organicTreatment  : [Text];
    chemicalTreatment : [Text];
    spraySchedule     : Text;
    source            : Common.ApiSource;
  };
};
