import List "mo:core/List";
import Time "mo:core/Time";
import Common "../types/common";
import Types "../types/detections";

module {
  public func addDetection(
    history : List.List<Types.DetectionEntry>,
    nextId  : Nat,
    userId  : Common.UserId,
    input   : Types.CreateDetectionInput,
  ) : Types.DetectionEntry {
    let entry : Types.DetectionEntry = {
      id            = nextId;
      userId;
      imageUrl      = input.imageUrl;
      detectionType = input.detectionType;
      cropName      = input.cropName;
      diseaseName   = input.diseaseName;
      confidence    = input.confidence;
      treatment     = input.treatmentNotes;
      medicineRecommended = input.medicineRecommendation;
      fertilizerRecommendation = input.fertilizerRecommendation;
      source        = input.source;
      timestamp     = Time.now();
    };
    // Note: List is immutable. Caller must handle list updates if needed.
    entry;
  };

  public func queryDetections(
    history : List.List<Types.DetectionEntry>,
    filter  : Types.DetectionFilter,
  ) : Common.Page<Types.DetectionEntry> {
    let pageSize = if (filter.pageSize == 0) { 10 } else { filter.pageSize };

    let filtered = history.filter(func(e) {
      let userMatch = switch (filter.userId) {
        case (?uid) { e.userId == uid };
        case null   { true };
      };
      let cropMatch = switch (filter.cropName) {
        case (?cn)  { e.cropName == cn };
        case null   { true };
      };
      let typeMatch = switch (filter.detectionType) {
        case (?dt) { e.detectionType == dt };
        case null  { true };
      };
      userMatch and cropMatch and typeMatch;
    });

    let total = filtered.size();
    let start = filter.page * pageSize;

    let items = if (start >= total) {
      [];
    } else {
      let end = if (start + pageSize > total) { total } else { start + pageSize };
      filtered.sliceToArray(start, end);
    };

    { items; total; page = filter.page; pageSize };
  };

  public func totalCount(
    history : List.List<Types.DetectionEntry>,
  ) : Nat {
    history.size();
  };
};
