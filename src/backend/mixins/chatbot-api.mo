import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import IcHttp "mo:caffeineai-http-outcalls/outcall";
import Common "../types/common";
import CTypes "../types/chatbot";
import LowcTypes "../types/lowc";
import ChatLib "../lib/chatbot";
import LowcLib "../lib/lowc";

mixin (
  chatHistory     : Map.Map<Text, CTypes.ChatHistoryEntry>,
  lowcRateWindows : Map.Map<Principal, LowcTypes.RateWindow>,
  lowcNonces      : Map.Map<Text, LowcTypes.IdempotencyEntry>,
  lowcRoles       : Map.Map<Principal, Common.Role>,
) {
  func _chatbotLowcCheck(caller : Principal, nonce : Text, timestamp : Int) : ?Text {
    switch (LowcLib.check(lowcRateWindows, lowcNonces, lowcRoles, caller, nonce, timestamp)) {
      case (#ok(())) null;
      case (#err(#RateLimitExceeded))   ?("Please wait a moment before trying again");
      case (#err(#DuplicateRequest))    ?("Duplicate request detected");
      case (#err(#TimestampOutOfRange)) ?("Request timestamp is out of range");
      case (#err(#Unauthorized))        ?("Unauthorized");
    };
  };

  public query func chatbotTransform(input : IcHttp.TransformationInput) : async IcHttp.TransformationOutput {
    IcHttp.transform(input);
  };

  // ── API key bindings (baked in at build time) ─────────────────────────────────
  // These are replaced by the build pipeline; keep placeholder guards for safety.
  let _groqApiKey        : Text = "YOUR_GROQ_API_KEY";
  let _openRouterApiKey  : Text = "YOUR_OPENROUTER_API_KEY";
  let _geminiApiKey      : Text = "YOUR_GEMINI_API_KEY";
  let _perplexityApiKey  : Text = "YOUR_PERPLEXITY_API_KEY";

  // Ordered model cascade: Groq (fastest) → OpenRouter → Gemini → Perplexity
  type ModelEntry = { provider : Text; apiKey : Text; model : Text };

  let _modelCascade : [ModelEntry] = [
    { provider = "groq";        apiKey = _groqApiKey;       model = "llama-3.3-70b-versatile" },
    { provider = "groq";        apiKey = _groqApiKey;       model = "mixtral-8x7b-32768" },
    { provider = "groq";        apiKey = _groqApiKey;       model = "gemma2-9b-it" },
    { provider = "openrouter";  apiKey = _openRouterApiKey; model = "meta-llama/llama-4-scout" },
    { provider = "openrouter";  apiKey = _openRouterApiKey; model = "mistralai/mistral-7b-instruct" },
    { provider = "openrouter";  apiKey = _openRouterApiKey; model = "qwen/qwen-2.5-72b-instruct" },
    { provider = "gemini";      apiKey = _geminiApiKey;     model = "gemini-2.0-flash" },
    { provider = "gemini";      apiKey = _geminiApiKey;     model = "gemini-1.5-flash" },
    { provider = "perplexity";  apiKey = _perplexityApiKey; model = "sonar" },
  ];

  func _callModel(
    entry       : ModelEntry,
    history     : [CTypes.ChatMessage],
    userMessage : Text,
  ) : async { #ok : (Text, Text); #err : Text } {
    switch (entry.provider) {
      case "groq"       { await ChatLib.callGroq(entry.apiKey, entry.model, history, userMessage, chatbotTransform) };
      case "openrouter" { await ChatLib.callOpenRouter(entry.apiKey, entry.model, history, userMessage, chatbotTransform) };
      case "gemini"     { await ChatLib.callGemini(entry.apiKey, entry.model, history, userMessage, chatbotTransform) };
      case "perplexity" { await ChatLib.callPerplexity(entry.apiKey, entry.model, history, userMessage, chatbotTransform) };
      case _            { #err("Unknown provider: " # entry.provider) };
    };
  };

  public shared ({ caller }) func sendChatMessage(
    message   : Text,
    history   : [CTypes.ChatMessageInput],
    nonce     : Text,
    timestamp : Int,
  ) : async CTypes.ChatResponse {
    switch (_chatbotLowcCheck(caller, nonce, timestamp)) {
      case (?e) { return { message = e; model = "none"; error = ?e } };
      case null {};
    };

    // Convert input messages to internal ChatMessage format for history
    let now = Time.now();
    let internalHistory = List.fromArray<CTypes.ChatMessageInput>(history)
      .map<CTypes.ChatMessageInput, CTypes.ChatMessage>(func(m) {
        { id = 0; sessionId = ""; userId = caller; role = m.role; content = m.content; modelUsed = ""; timestamp = now }
      }).toArray();

    // Try each model in cascade order — first success wins
    var idx = 0;
    while (idx < _modelCascade.size()) {
      let entry = _modelCascade[idx];
      let result = await _callModel(entry, internalHistory, message);
      switch (result) {
        case (#ok((content, model))) {
          let updated = List.fromArray<CTypes.ChatMessage>(internalHistory);
          updated.add({ id = 0; sessionId = ""; userId = caller; role = #user; content = message; modelUsed = ""; timestamp = now });
          updated.add({ id = 0; sessionId = ""; userId = caller; role = #assistant; content; modelUsed = model; timestamp = now });
          ChatLib.saveHistory(chatHistory, caller, updated.toArray());
          return { message = content; model; error = null };
        };
        case (#err(_)) {};
      };
      idx += 1;
    };

    // All models exhausted
    {
      message = "I'm unable to respond right now. All AI models are temporarily unavailable. Please try again in a moment.";
      model   = "none";
      error   = ?"All models exhausted";
    };
  };

  public query ({ caller }) func getChatHistory() : async [CTypes.ChatMessage] {
    ChatLib.getHistory(chatHistory, caller);
  };

  public shared ({ caller }) func clearChatHistory(
    nonce     : Text,
    timestamp : Int,
  ) : async Bool {
    switch (_chatbotLowcCheck(caller, nonce, timestamp)) {
      case (?_) { return false };
      case null {};
    };
    let key = ChatLib.sessionKey(caller);
    chatHistory.remove(key);
    true;
  };
};
