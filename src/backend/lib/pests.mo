import List "mo:core/List";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import IcHttp "mo:caffeineai-http-outcalls/outcall";
import Common "../types/common";
import PTypes "../types/pests";

module {
  // ── JSON helpers ─────────────────────────────────────────────────────────────

  func parseFloat(s : Text) : Float {
    let trimmed = s.trim(#text " ").trim(#text "\n").trim(#text "\r").trim(#text "\"");
    if (trimmed.isEmpty()) return 0.0;
    let (isNeg, rest) = if (trimmed.startsWith(#text "-")) {
      (true, trimmed.trimStart(#text "-"))
    } else {
      (false, trimmed)
    };
    let parts = rest.split(#text ".").toArray();
    if (parts.size() == 0) return 0.0;
    let intPart : Float = switch (Nat.fromText(parts[0])) {
      case (?n) n.toFloat();
      case null 0.0;
    };
    let fracPart : Float = if (parts.size() > 1) {
      let ft = parts[1];
      let fl = ft.size();
      switch (Nat.fromText(ft)) {
        case (?n) {
          var d : Float = 1.0;
          var i = 0;
          while (i < fl) { d := d * 10.0; i += 1; };
          n.toFloat() / d;
        };
        case null 0.0;
      };
    } else { 0.0 };
    let result = intPart + fracPart;
    if (isNeg) -result else result;
  };

  func extractField(json : Text, field : Text) : Text {
    let needle = "\"" # field # "\":\"";
    let parts = json.split(#text needle).toArray();
    if (parts.size() < 2) return "";
    let after = parts[1];
    let vp = after.split(#text "\"").toArray();
    if (vp.size() == 0) return "";
    vp[0];
  };

  func extractNumericField(json : Text, field : Text) : Float {
    let needle = "\"" # field # "\":";
    let parts = json.split(#text needle).toArray();
    if (parts.size() < 2) return 0.0;
    let after = parts[1];
    var value = "";
    for (ch in after.toIter()) {
      if (ch == ',' or ch == '}' or ch == '\n' or ch == ']' or ch == ' ') {}
      else { value := value # Text.fromChar(ch) };
    };
    parseFloat(value);
  };

  func classifySeverity(confidence : Float) : PTypes.PestSeverity {
    if (confidence > 0.75) #dangerous
    else if (confidence > 0.45) #moderate
    else #mild;
  };

  // ── Parser: Crop.Health (kindwise) ──────────────────────────────────────────

  func parseKindwise(json : Text) : ?PTypes.PestResult {
    let pestName = extractField(json, "name");
    if (pestName.isEmpty()) return null;
    let confidence = extractNumericField(json, "probability");
    let treatment = extractField(json, "treatment");
    let organic = extractField(json, "organic");
    let severity = classifySeverity(confidence);
    ?{
      pestName;
      confidence;
      severity;
      organicTreatment  = if (organic.isEmpty()) ["Neem oil spray"] else [organic];
      chemicalTreatment = if (treatment.isEmpty()) ["Consult local extension officer"] else [treatment];
      spraySchedule     = "Every 7 days for 3 applications";
      sourceApiUsed     = #cropHealth;
      error             = null;
    };
  };

  // ── Parser: iNaturalist fallback ─────────────────────────────────────────────

  func parseINaturalist(json : Text) : ?PTypes.PestResult {
    let commonName = extractField(json, "preferred_common_name");
    let sciName    = extractField(json, "name");
    let pestName   = if (not commonName.isEmpty()) commonName else sciName;
    if (pestName.isEmpty()) return null;
    let confidence = extractNumericField(json, "score");
    ?{
      pestName;
      confidence;
      severity          = classifySeverity(confidence);
      organicTreatment  = ["Neem-based pesticides", "Pheromone traps"];
      chemicalTreatment = ["Consult ICAR guidelines for " # pestName # " management"];
      spraySchedule     = "As needed per ICAR advisory";
      sourceApiUsed     = #inaturalist;
      error             = null;
    };
  };

  // ── Persistence ───────────────────────────────────────────────────────────────

  public func storeDetection(
    detections : List.List<PTypes.PestEntry>,
    nextId     : Nat,
    userId     : Common.UserId,
    imageUrl   : Text,
    result     : PTypes.PestResult,
  ) : PTypes.PestEntry {
    let entry : PTypes.PestEntry = {
      id                = nextId + detections.size();
      userId;
      imageUrl;
      pestName          = result.pestName;
      severity          = result.severity;
      organicTreatment  = result.organicTreatment;
      chemicalTreatment = result.chemicalTreatment;
      spraySchedule     = result.spraySchedule;
      source            = result.sourceApiUsed;
      timestamp         = Time.now();
    };
    // Note: List is immutable. Return entry for confirmation.
    entry;
  };

  public func getByUser(
    detections : List.List<PTypes.PestEntry>,
    userId     : Common.UserId,
  ) : [PTypes.PestEntry] {
    detections.filter(func(d) { d.userId == userId }).toArray();
  };

  // ── AI identification cascade ────────────────────────────────────────────────

  public func identifyPest(
    kindwiseApiKey : Text,
    imageBase64    : Text,
    mimeType       : Text,
    transform      : IcHttp.Transform,
  ) : async PTypes.PestResult {
    // Primary: Crop.Health (kindwise)
    if (not kindwiseApiKey.isEmpty() and kindwiseApiKey != "KINDWISE_API_KEY") {
      let url     = "https://crop.kindwise.com/api/v1/identification";
      let headers : [IcHttp.Header] = [
        { name = "Content-Type"; value = "application/json" },
        { name = "Api-Key"; value = kindwiseApiKey },
      ];
      let body = "{\"images\":[\"data:" # mimeType # ";base64," # imageBase64 # "\"]}";
      try {
        let resp = await IcHttp.httpPostRequest(url, headers, body, transform);
        switch (parseKindwise(resp)) {
          case (?result) return result;
          case null {};
        };
      } catch (_) {};
    };

    // Fallback: iNaturalist
    let inatUrl = "https://api.inaturalist.org/v1/identifications";
    let inatBody = "{\"image\":\"data:" # mimeType # ";base64," # imageBase64 # "\"}";
    try {
      let resp = await IcHttp.httpPostRequest(inatUrl, [], inatBody, transform);
      switch (parseINaturalist(resp)) {
        case (?result) return result;
        case null {};
      };
    } catch (_) {};

    // All sources failed
    {
      pestName          = "Unknown";
      confidence        = 0.0;
      severity          = #mild;
      organicTreatment  = ["Neem oil spray is a safe general-purpose organic option"];
      chemicalTreatment = ["Consult your local Krishi Vigyan Kendra"];
      spraySchedule     = "As advised by local agricultural extension officer";
      sourceApiUsed     = #unknown;
      error             = ?"Pest identification service unavailable. Please try again later.";
    };
  };
};
