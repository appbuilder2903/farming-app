import Common "common";

/// Crop disease and pest detection types.
module {
  /// Distinguishes between a disease detection and a pest detection run.
  public type DetectionType = { #disease; #pest };

  /// Persisted record of a single detection event.
  public type DetectionEntry = {
    id            : Nat;
    userId        : Common.UserId;
    imageUrl      : Text;
    detectionType : DetectionType;
    cropName      : Text;
    diseaseName   : Text;
    confidence    : Float;
    treatment     : Text;
    /// Medicine/chemical product recommended by AI.
    medicineRecommended : Text;
    fertilizerRecommendation : Text;
    source        : Common.ApiSource;
    timestamp     : Common.Timestamp;
  };

  /// Structured result returned to the frontend after AI analysis.
  public type DetectionResult = {
    name               : Text;
    confidence         : Float;
    description        : Text;
    treatment          : Text;
    prevention         : Text;
    medicineRecommended : Text;
    sourceApiUsed      : Common.ApiSource;
  };

  /// Input when a user submits a new detection.
  public type CreateDetectionInput = {
    cropName      : Text;
    detectionType : DetectionType;
    diseaseName   : Text;
    confidence    : Float;
    aiResult      : Text;
    treatmentNotes : Text;
    imageUrl      : Text;
    medicineRecommendation : Text;
    fertilizerRecommendation : Text;
    source        : Common.ApiSource;
  };

  /// Filter parameters for querying the detection history.
  public type DetectionFilter = {
    userId        : ?Common.UserId;
    cropName      : ?Text;
    detectionType : ?DetectionType;
    page          : Nat;
    pageSize      : Nat;
  };
};
