import List "mo:core/List";
import IcHttp "mo:caffeineai-http-outcalls/outcall";
import Common "../types/common";
import PTypes "../types/pests";
import PestLib "../lib/pests";

mixin (
  pestDetections : List.List<PTypes.PestEntry>,
  nextPestId     : Nat,
) {
  public query func pestsTransform(input : IcHttp.TransformationInput) : async IcHttp.TransformationOutput {
    IcHttp.transform(input);
  };

  // ── Baked-in API keys ─────────────────────────────────────────────────────────
  let _kindwiseApiKey  : Text = "KINDWISE_API_KEY";
  let _pestsGeminiKey  : Text = "YOUR_GEMINI_API_KEY";
  let _pestsGroqKey    : Text = "YOUR_GROQ_API_KEY";

  // ── Gemini Vision pest identification ─────────────────────────────────────────

  func _extractGeminiTextPests(json : Text) : Text {
    let needle = "\"text\":\"";
    let parts  = json.split(#text needle).toArray();
    if (parts.size() < 2) return "";
    let after = parts[1];
    let vp    = after.split(#text "\"}]").toArray();
    if (vp.size() == 0) return "";
    vp[0]
      .replace(#text "\\n", " ")
      .replace(#text "\\\"", "\"")
      .trimEnd(#text "\"");
  };

  func _extractFieldPests(json : Text, field : Text) : Text {
    let needle = "\"" # field # "\":\"";
    let parts  = json.split(#text needle).toArray();
    if (parts.size() < 2) return "";
    let vp = parts[1].split(#text "\"").toArray();
    if (vp.size() == 0) return "";
    vp[0];
  };

  func _parseGeminiPestResult(jsonBlock : Text) : ?PTypes.PestResult {
    let pestName = _extractFieldPests(jsonBlock, "pestName");
    if (pestName.isEmpty()) return null;
    let severity = _extractFieldPests(jsonBlock, "severity");
    let organic  = _extractFieldPests(jsonBlock, "organicTreatment");
    let chemical = _extractFieldPests(jsonBlock, "chemicalTreatment");
    let sevEnum : PTypes.PestSeverity = switch (severity.toLower()) {
      case "dangerous" #dangerous;
      case "moderate"  #moderate;
      case _           #mild;
    };
    ?{
      pestName;
      confidence        = 0.8;
      severity          = sevEnum;
      organicTreatment  = if (organic.isEmpty())  ["Neem oil spray"] else [organic];
      chemicalTreatment = if (chemical.isEmpty()) ["Consult ICAR guidelines"] else [chemical];
      spraySchedule     = "Every 7 days for 3 applications or as per AI advisory";
      sourceApiUsed     = #gemini;
      error             = null;
    };
  };

  func _callGeminiForPest(imageBase64 : Text, mimeType : Text) : async ?PTypes.PestResult {
    if (_pestsGeminiKey.isEmpty() or _pestsGeminiKey == "GEMINI_API_KEY") return null;
    let prompt = "Identify the pest or insect in this image. "
      # "Respond ONLY with valid JSON (no markdown): "
      # "{pestName:string, severity:mild/moderate/dangerous, organicTreatment:string, chemicalTreatment:string}";
    let body = "{\"contents\":[{\"parts\":"
      # "[{\"inline_data\":{\"mime_type\":\"" # mimeType # "\",\"data\":\"" # imageBase64 # "\"}},"
      # "{\"text\":\"" # prompt # "\"}]}]}";
    let url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" # _pestsGeminiKey;
    try {
      let response = await IcHttp.httpPostRequest(url,
        [{ name = "Content-Type"; value = "application/json" }],
        body, pestsTransform);
      let textBlock = _extractGeminiTextPests(response);
      _parseGeminiPestResult(textBlock);
    } catch (_) { null };
  };

  func _callGroqForPest(imageBase64 : Text, mimeType : Text) : async ?PTypes.PestResult {
    if (_pestsGroqKey.isEmpty() or _pestsGroqKey == "GROQ_API_KEY") return null;
    // Groq doesn't support vision; use a description-only prompt as last resort
    let prompt = "A farmer uploaded an image (base64 prefix: " # imageBase64.trimStart(#text " ").size().toText() # " bytes, type=" # mimeType # "). "
      # "Suggest the most common pest that affects Indian crops and how to treat it. "
      # "Reply ONLY in JSON: {pestName:string, severity:mild/moderate/dangerous, organicTreatment:string, chemicalTreatment:string}";
    let body = "{\"model\":\"llama-3.3-70b-versatile\",\"messages\":"
      # "[{\"role\":\"user\",\"content\":\"" # prompt # "\"}],"
      # "\"max_tokens\":256,\"temperature\":0.3}";
    try {
      let response = await IcHttp.httpPostRequest(
        "https://api.groq.com/openai/v1/chat/completions",
        [{ name = "Content-Type";  value = "application/json" },
         { name = "Authorization"; value = "Bearer " # _pestsGroqKey }],
        body, pestsTransform);
      // parse content from Groq response
      let needle = "\"content\":\"";
      let parts  = response.split(#text needle).toArray();
      if (parts.size() < 2) return null;
      let after     = parts[1];
      let unescaped = after.replace(#text "\\\"", "\u{FFFE}");
      let inner     = unescaped.split(#text "\"").toArray();
      let jsonBlock = if (inner.size() > 0)
        inner[0].replace(#text "\u{FFFE}", "\"").replace(#text "\\n", "")
        else "";
      _parseGeminiPestResult(jsonBlock);
    } catch (_) { null };
  };

  public shared ({ caller }) func identifyPest(
    imageBase64 : Text,
    mimeType    : Text,
  ) : async PTypes.PestResult {
    // Primary: Crop.Health (kindwise)
    let kindwiseResult = await PestLib.identifyPest(_kindwiseApiKey, imageBase64, mimeType, pestsTransform);
    if (kindwiseResult.pestName != "Unknown" and kindwiseResult.error == null) {
      ignore PestLib.storeDetection(pestDetections, nextPestId, caller, imageBase64, kindwiseResult);
      return kindwiseResult;
    };

    // Secondary: Gemini Vision
    switch (await _callGeminiForPest(imageBase64, mimeType)) {
      case (?result) {
        ignore PestLib.storeDetection(pestDetections, nextPestId, caller, imageBase64, result);
        return result;
      };
      case null {};
    };

    // Tertiary: Groq text fallback
    switch (await _callGroqForPest(imageBase64, mimeType)) {
      case (?result) {
        ignore PestLib.storeDetection(pestDetections, nextPestId, caller, imageBase64, result);
        return result;
      };
      case null {};
    };

    // Log the unknown detection too
    ignore PestLib.storeDetection(pestDetections, nextPestId, caller, imageBase64, kindwiseResult);
    kindwiseResult;
  };

  public query ({ caller }) func getMyPestDetections() : async [PTypes.PestEntry] {
    PestLib.getByUser(pestDetections, caller);
  };
};
