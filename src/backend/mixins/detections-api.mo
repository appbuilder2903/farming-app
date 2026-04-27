import List "mo:core/List";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Blob "mo:core/Blob";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import Principal "mo:core/Principal";
import IcHttp "mo:caffeineai-http-outcalls/outcall";
import Common "../types/common";
import DTypes "../types/detections";
import UTypes "../types/users";
import LowcTypes "../types/lowc";
import DetectionLib "../lib/detections";
import LowcLib "../lib/lowc";

mixin (
  history         : List.List<DTypes.DetectionEntry>,
  profiles        : List.List<UTypes.UserProfile>,
  nextDetectionId : Nat,
  lowcRateWindows : Map.Map<Principal, LowcTypes.RateWindow>,
  lowcNonces      : Map.Map<Text, LowcTypes.IdempotencyEntry>,
  lowcRoles       : Map.Map<Principal, Common.Role>,
) {
  func _detectionsLowcCheck(caller : Principal, nonce : Text, timestamp : Int) : ?Text {
    switch (LowcLib.check(lowcRateWindows, lowcNonces, lowcRoles, caller, nonce, timestamp)) {
      case (#ok(())) null;
      case (#err(#RateLimitExceeded))   ?("Please wait a moment before trying again");
      case (#err(#DuplicateRequest))    ?("Duplicate request detected");
      case (#err(#TimestampOutOfRange)) ?("Request timestamp is out of range");
      case (#err(#Unauthorized))        ?("Unauthorized");
    };
  };

  public query func detectionsTransform(input : IcHttp.TransformationInput) : async IcHttp.TransformationOutput {
    IcHttp.transform(input);
  };

  // ── Base64 encoding ───────────────────────────────────────────────────────────
  let _b64Chars : [Text] = [
    "A","B","C","D","E","F","G","H","I","J","K","L","M",
    "N","O","P","Q","R","S","T","U","V","W","X","Y","Z",
    "a","b","c","d","e","f","g","h","i","j","k","l","m",
    "n","o","p","q","r","s","t","u","v","w","x","y","z",
    "0","1","2","3","4","5","6","7","8","9","+","/"
  ];

  func _base64Encode(data : Blob) : Text {
    let bytes = data.toArray();
    let len   = bytes.size();
    var result = "";
    var i = 0;
    while (i + 2 < len) {
      let b0 = bytes[i].toNat();
      let b1 = bytes[i + 1].toNat();
      let b2 = bytes[i + 2].toNat();
      result := result
        # _b64Chars[(b0 / 4) % 64]
        # _b64Chars[((b0 % 4) * 16 + b1 / 16) % 64]
        # _b64Chars[((b1 % 16) * 4 + b2 / 64) % 64]
        # _b64Chars[b2 % 64];
      i += 3;
    };
    if (i + 1 == len) {
      let b0 = bytes[i].toNat();
      result := result # _b64Chars[(b0 / 4) % 64] # _b64Chars[(b0 % 4) * 16] # "==";
    } else if (i + 2 == len) {
      let b0 = bytes[i].toNat();
      let b1 = bytes[i + 1].toNat();
      result := result
        # _b64Chars[(b0 / 4) % 64]
        # _b64Chars[((b0 % 4) * 16 + b1 / 16) % 64]
        # _b64Chars[(b1 % 16) * 4]
        # "=";
    };
    result;
  };

  // ── JSON helpers ─────────────────────────────────────────────────────────────

  func _extractJsonField(json : Text, field : Text) : Text {
    let needle = "\"" # field # "\":\"";
    let parts  = json.split(#text needle).toArray();
    if (parts.size() < 2) return "";
    let after = parts[1];
    let vp    = after.split(#text "\"").toArray();
    if (vp.size() == 0) return "";
    vp[0];
  };

  func _extractJsonFloat(json : Text, field : Text) : Float {
    let needle = "\"" # field # "\":";
    let parts  = json.split(#text needle).toArray();
    if (parts.size() < 2) return 0.0;
    let after = parts[1];
    var value = "";
    for (ch in after.toIter()) {
      if (ch == ',' or ch == '}' or ch == '\n' or ch == ']') {}
      else { value := value # Text.fromChar(ch) };
    };
    let t = value.trim(#text " ").trim(#text "\"");
    if (t.isEmpty()) return 0.0;
    let (neg, rest) = if (t.startsWith(#text "-")) (true, t.trimStart(#text "-")) else (false, t);
    let pa = rest.split(#text ".").toArray();
    let ip : Float = switch (Nat.fromText(pa[0])) { case (?n) n.toFloat(); case null 0.0 };
    let fp : Float = if (pa.size() > 1) {
      let ft = pa[1]; let fl = ft.size();
      switch (Nat.fromText(ft)) {
        case (?n) { var d : Float = 1.0; var i = 0; while (i < fl) { d := d * 10.0; i += 1 }; n.toFloat() / d };
        case null 0.0;
      };
    } else { 0.0 };
    let r = ip + fp;
    if (neg) -r else r;
  };

  func _extractJsonBlock(text : Text) : Text {
    let stripped = text
      .replace(#text "```json", "")
      .replace(#text "```", "")
      .trim(#text " ")
      .trim(#text "\n");
    let startParts = stripped.split(#text "{").toArray();
    if (startParts.size() < 2) return stripped;
    var result = "{";
    var i = 1;
    while (i < startParts.size()) {
      if (i > 1) result := result # "{";
      result := result # startParts[i];
      i += 1;
    };
    let endParts = result.split(#text "}").toArray();
    if (endParts.size() == 0) return result;
    var rebuilt = "";
    var j = 0;
    while (j + 1 < endParts.size()) {
      if (j > 0) rebuilt := rebuilt # "}";
      rebuilt := rebuilt # endParts[j];
      j += 1;
    };
    rebuilt # "}";
  };

  func _extractGeminiText(responseJson : Text) : Text {
    let needle = "\"text\":\"";
    let parts  = responseJson.split(#text needle).toArray();
    if (parts.size() < 2) return responseJson;
    let after = parts[1];
    let endParts = after.split(#text "\"}]").toArray();
    let rawText  = if (endParts.size() > 0) endParts[0] else after;
    rawText
      .replace(#text "\\n", "\n")
      .replace(#text "\\t", "\t")
      .trimEnd(#text "\"");
  };

  func _extractOpenAiText(responseJson : Text) : Text {
    let needle = "\"content\":\"";
    let parts  = responseJson.split(#text needle).toArray();
    if (parts.size() < 2) return "";
    let after    = parts[1];
    let unescaped = after.replace(#text "\\\"", "\u{FFFE}");
    let innerParts = unescaped.split(#text "\"").toArray();
    let raw = if (innerParts.size() > 0) innerParts[0] else "";
    raw
      .replace(#text "\u{FFFE}", "\"")
      .replace(#text "\\n", "\n")
      .replace(#text "\\t", "\t");
  };

  func _parseDetectionJson(jsonBlock : Text) : DTypes.DetectionResult {
    let name        = _extractJsonField(jsonBlock, "diseaseName");
    let confidence  = _extractJsonFloat(jsonBlock, "confidence");
    let description = _extractJsonField(jsonBlock, "aiResult");
    let treatment   = _extractJsonField(jsonBlock, "treatmentNotes");
    let prevention  = _extractJsonField(jsonBlock, "prevention");
    let medicine    = _extractJsonField(jsonBlock, "medicineRecommendation");
    {
      name               = if (name.isEmpty()) "Unknown Disease" else name;
      confidence         = if (confidence == 0.0) 0.5 else confidence;
      description        = if (description.isEmpty()) jsonBlock else description;
      treatment;
      prevention;
      medicineRecommended = medicine;
      sourceApiUsed       = #gemini;
    };
  };

  // ── Public API ────────────────────────────────────────────────────────────────

  public shared ({ caller }) func addDetection(
    input     : DTypes.CreateDetectionInput,
    nonce     : Text,
    timestamp : Int,
  ) : async { #ok : DTypes.DetectionEntry; #err : Text } {
    switch (_detectionsLowcCheck(caller, nonce, timestamp)) {
      case (?e) { return #err(e) };
      case null {};
    };
    let entry = DetectionLib.addDetection(history, nextDetectionId + history.size(), caller, input);
    #ok(entry);
  };

  public query ({ caller }) func getMyDetections(
    page     : Nat,
    pageSize : Nat,
  ) : async Common.Page<DTypes.DetectionEntry> {
    DetectionLib.queryDetections(history, {
      userId = ?caller; cropName = null; detectionType = null; page; pageSize;
    });
  };

  public query func getDetectionsByCrop(
    cropName : Text,
    page     : Nat,
    pageSize : Nat,
  ) : async Common.Page<DTypes.DetectionEntry> {
    DetectionLib.queryDetections(history, {
      userId = null; cropName = ?cropName; detectionType = null; page; pageSize;
    });
  };

  public query func getDetectionsByUser(
    userId   : Common.UserId,
    page     : Nat,
    pageSize : Nat,
  ) : async Common.Page<DTypes.DetectionEntry> {
    DetectionLib.queryDetections(history, {
      userId = ?userId; cropName = null; detectionType = null; page; pageSize;
    });
  };

  // Analyze disease: Gemini primary → GPT-4o fallback → Crop.Health tertiary
  public shared ({ caller }) func analyzeDisease(
    imageData : Blob,
    cropName  : Text,
    nonce     : Text,
    timestamp : Int,
  ) : async { #ok : DTypes.DetectionResult; #err : Text } {
    switch (_detectionsLowcCheck(caller, nonce, timestamp)) {
      case (?e) { return #err(e) };
      case null {};
    };

    let maxBytes = 1_500_000;
    if (imageData.size() > maxBytes) {
      return #err("Image too large. Please use an image under 1.5MB.");
    };

    let base64Image = _base64Encode(imageData);

    let prompt = "You are an agricultural expert. Analyze this crop image for disease. "
      # "Crop: " # cropName # ". "
      # "Respond ONLY with valid JSON (no markdown): "
      # "{diseaseName:string, confidence:float 0-1, severity:low/medium/high, "
      # "aiResult:string, treatmentNotes:string, prevention:string, "
      # "medicineRecommendation:string}";

    // PRIMARY: Gemini 2.5 Flash
    let geminiApiKey = "AIzaSyCQJYYYsLHeQTLvCY9bv73U2fsqsdCBEv0";
    if (not geminiApiKey.isEmpty()) {
      let geminiBody = "{\"contents\":[{\"parts\":[{\"inline_data\":{\"mime_type\":\"image/jpeg\",\"data\":\""
        # base64Image # "\"}},{\"text\":\"" # prompt # "\"}]}]}";
      let geminiUrl  = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=" # geminiApiKey;
      try {
        let responseText = await IcHttp.httpPostRequest(geminiUrl,
          [{ name = "Content-Type"; value = "application/json" }],
          geminiBody, detectionsTransform);
        let jsonBlock = _extractJsonBlock(_extractGeminiText(responseText));
        let result    = _parseDetectionJson(jsonBlock);
        if (result.name != "Unknown Disease") { return #ok({ result with sourceApiUsed = #gemini }) };
      } catch (_) {};
    };

    // FALLBACK: GPT-4o Vision
    let openaiApiKey = "YOUR_OPENAI_API_KEY";
    if (not openaiApiKey.isEmpty()) {
      let gptBody = "{\"model\":\"gpt-4o\",\"messages\":[{\"role\":\"user\",\"content\":"
        # "[{\"type\":\"image_url\",\"image_url\":{\"url\":\"data:image/jpeg;base64," # base64Image # "\"}},"
        # "{\"type\":\"text\",\"text\":\"" # prompt # "\"}]}],\"max_tokens\":1024}";
      try {
        let responseText = await IcHttp.httpPostRequest("https://api.openai.com/v1/chat/completions",
          [{ name = "Content-Type"; value = "application/json" },
           { name = "Authorization"; value = "Bearer " # openaiApiKey }],
          gptBody, detectionsTransform);
        let jsonBlock = _extractJsonBlock(_extractOpenAiText(responseText));
        let result    = _parseDetectionJson(jsonBlock);
        if (result.name != "Unknown Disease") { return #ok({ result with sourceApiUsed = #openai }) };
      } catch (_) {};
    };

    // TERTIARY: Crop.Health (kindwise)
    let kindwiseApiKey = "KINDWISE_API_KEY";
    if (not kindwiseApiKey.isEmpty() and kindwiseApiKey != "KINDWISE_API_KEY") {
      let kindwiseBody = "{\"images\":[\"data:image/jpeg;base64," # base64Image # "\"]}";
      try {
        let responseText = await IcHttp.httpPostRequest("https://crop.kindwise.com/api/v1/identification",
          [{ name = "Content-Type"; value = "application/json" },
           { name = "Api-Key"; value = kindwiseApiKey }],
          kindwiseBody, detectionsTransform);
        let diseaseName = _extractJsonField(responseText, "name");
        if (not diseaseName.isEmpty()) {
          let confidence = _extractJsonFloat(responseText, "probability");
          return #ok({
            name               = diseaseName;
            confidence         = if (confidence == 0.0) 0.7 else confidence;
            description        = "Identified via Crop.Health disease library";
            treatment          = _extractJsonField(responseText, "treatment");
            prevention         = "";
            medicineRecommended = _extractJsonField(responseText, "treatment");
            sourceApiUsed      = #cropHealth;
          });
        };
      } catch (_) {};
    };

    #err("AI analysis failed. Please configure GEMINI_API_KEY or OPENAI_API_KEY and try again.");
  };
};
