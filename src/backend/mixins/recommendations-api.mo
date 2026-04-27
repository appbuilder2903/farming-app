import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import IcHttp "mo:caffeineai-http-outcalls/outcall";
import UTypes "../types/users";
import Types "../types/recommendations";
import Common "../types/common";
import RecoLib "../lib/recommendations";

mixin (
  recommendations : List.List<Types.RecommendationRecord>,
  profiles        : List.List<UTypes.UserProfile>,
) {
  func requireAuth(caller : Principal) {
    if (caller.isAnonymous()) Runtime.trap("Authentication required");
  };

  func isAdmin(caller : Principal) : Bool {
    switch (profiles.find(func(p) { Principal.equal(p.id, caller) })) {
      case (?p) { p.role == #admin };
      case null { false };
    };
  };

  public query func recoTransform(input : IcHttp.TransformationInput) : async IcHttp.TransformationOutput {
    IcHttp.transform(input);
  };

  // ── Baked-in API keys ─────────────────────────────────────────────────────────
  let _recoGroqKey : Text = "YOUR_GROQ_API_KEY";

  /// Extract a JSON string field value (simple, no nesting).
  func _extractFieldReco(json : Text, field : Text) : Text {
    let needle = "\"" # field # "\":\"";
    let parts  = json.split(#text needle).toArray();
    if (parts.size() < 2) return "";
    let after = parts[1];
    let vp    = after.split(#text "\"").toArray();
    if (vp.size() == 0) return "";
    vp[0];
  };

  /// Ask Groq to enrich or validate rule-based recommendations.
  func _callGroqForRecommendation(
    input : Types.RecommendationRequest,
    recs  : [Types.CropRecommendation],
  ) : async Text {
    if (_recoGroqKey.isEmpty() or _recoGroqKey == "GROQ_API_KEY") {
      return "";
    };
    let cropNames = List.fromArray<Types.CropRecommendation>(recs)
      .map(func(r : Types.CropRecommendation) : Text { r.cropName })
      .toArray();
    var namesStr = "";
    for (n in cropNames.values()) {
      if (namesStr.size() > 0) namesStr := namesStr # ", ";
      namesStr := namesStr # n;
    };
    let prompt = "You are an agricultural expert for India. A farmer has the following farm conditions: "
      # "soil=" # input.soilType # ", rainfall=" # input.rainfallMm.toText() # "mm, "
      # "region=" # input.region # ", season=" # input.season # ", "
      # "water=" # input.waterAvailability # ", budget=Rs" # input.budget.toText() # ". "
      # "The system already suggests: " # namesStr # ". "
      # "Provide ONE additional high-value crop recommendation not in this list that suits these conditions. "
      # "Reply ONLY in JSON: {\"cropName\":\"...\",\"variety\":\"...\",\"reason\":\"...\",\"expectedYield\":\"...\",\"inputCost\":\"...\"}";

    let body = "{\"model\":\"llama-3.3-70b-versatile\",\"messages\":"
      # "[{\"role\":\"system\",\"content\":\"You are an expert agronomist for India.\"},"
      # "{\"role\":\"user\",\"content\":\"" # prompt # "\"}],"
      # "\"max_tokens\":512,\"temperature\":0.3}";
    let headers : [IcHttp.Header] = [
      { name = "Content-Type";  value = "application/json" },
      { name = "Authorization"; value = "Bearer " # _recoGroqKey },
    ];
    try {
      let response = await IcHttp.httpPostRequest(
        "https://api.groq.com/openai/v1/chat/completions",
        headers, body, recoTransform
      );
      response;
    } catch (_) { "" };
  };

  /// Parse AI response into a CropRecommendation, fallback to null.
  func _parseAiReco(json : Text) : ?Types.CropRecommendation {
    let cropName = _extractFieldReco(json, "cropName");
    if (cropName.isEmpty()) return null;
    let variety  = _extractFieldReco(json, "variety");
    let reason   = _extractFieldReco(json, "reason");
    let yield_   = _extractFieldReco(json, "expectedYield");
    ?{
      cropName;
      variety  = if (variety.isEmpty())  "Local"   else variety;
      successRate      = 0.75;
      expectedYield    = if (yield_.isEmpty())  "Varies" else yield_;
      waterRequirement = "Medium";
      fertilizerNeeds  = "As per local advisory";
      plantingSeason   = "Per regional calendar";
      harvestSeason    = "Per regional calendar";
      estimatedRevenue = 0.0;
      inputCost        = 0.0;
      profitMargin     = 0.0;
      marketDemand     = #medium;
      source           = #unknown;
    };
  };

  /// Create a rule-based crop recommendation for the authenticated caller.
  public shared ({ caller }) func createCropRecommendation(
    input : Types.RecommendationRequest
  ) : async Types.RecommendationRecord {
    requireAuth(caller);
    RecoLib.createRecommendation(recommendations, caller, input);
  };

  /// Create an AI-enriched crop recommendation (rule-based + Groq top-up).
  public shared ({ caller }) func recommendCropsAi(
    input : Types.RecommendationRequest
  ) : async Types.RecommendationRecord {
    requireAuth(caller);
    let record = RecoLib.createRecommendation(recommendations, caller, input);

    // Try to enrich with one AI-generated suggestion
    let aiResponse = await _callGroqForRecommendation(input, record.recommendations);
    if (not aiResponse.isEmpty()) {
      let needle = "\"content\":\"";
      let parts  = aiResponse.split(#text needle).toArray();
      let jsonBlock : Text = if (parts.size() >= 2) {
        let after = parts[1];
        let unescaped = after.replace(#text "\\\"", "\u{FFFE}");
        let inner = unescaped.split(#text "\"").toArray();
        let raw = if (inner.size() > 0) inner[0] else "";
        raw.replace(#text "\u{FFFE}", "\"")
           .replace(#text "\\n", "")
           .replace(#text "\\t", "");
      } else { aiResponse };

      switch (_parseAiReco(jsonBlock)) {
        case (?aiReco) {
          // Find this record in store and update recommendations in-place
          let idx = recommendations.findIndex(func(r) { r.id == record.id });
          switch (idx) {
            case (?i) {
              let old = recommendations.at(i);
              let merged = List.fromArray<Types.CropRecommendation>(old.recommendations);
              merged.add(aiReco);
                let updated : Types.RecommendationRecord = {
                old with
                recommendations = merged.toArray();
                sources = old.sources.concat(["Groq Llama 3.3 AI Advisory"]);
              };
              recommendations.put(i, updated);
              return updated;
            };
            case null {};
          };
        };
        case null {};
      };
    };
    record;
  };

  /// Retrieve paginated recommendations for the authenticated caller.
  public query ({ caller }) func getMyCropRecommendations(
    page     : Nat,
    pageSize : Nat,
  ) : async Common.Page<Types.RecommendationRecord> {
    requireAuth(caller);
    RecoLib.getMyRecommendations(recommendations, caller, page, pageSize);
  };

  /// Admin only: all recommendations across all users (paginated).
  public query ({ caller }) func getAllCropRecommendations(
    page     : Nat,
    pageSize : Nat,
  ) : async Common.Page<Types.RecommendationRecord> {
    if (not isAdmin(caller)) Runtime.trap("Admin access required");
    RecoLib.getAllRecommendations(recommendations, page, pageSize);
  };
};
