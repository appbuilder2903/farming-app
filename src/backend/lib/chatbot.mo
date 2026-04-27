import Map "mo:core/Map";
import List "mo:core/List";
import Text "mo:core/Text";
import Time "mo:core/Time";
import IcHttp "mo:caffeineai-http-outcalls/outcall";
import Common "../types/common";
import CTypes "../types/chatbot";

module {
  let systemPrompt : Text = "You are a helpful agricultural advisor for Indian farmers. Answer in the user's language. Provide practical, actionable advice about crops, weather, pests, and farming practices. Keep answers concise and easy to understand.";

  func chatRoleText(role : CTypes.ChatRole) : Text {
    switch role {
      case (#user)      "user";
      case (#assistant) "assistant";
      case (#sysPrompt) "system";
    };
  };

  func extractJsonString(json : Text, needle : Text) : Text {
    let parts = json.split(#text needle).toArray();
    if (parts.size() < 2) return "";
    let after = parts[1];
    let unescaped = after.replace(#text "\\\"", "\u{FFFE}");
    let innerParts = unescaped.split(#text "\"").toArray();
    if (innerParts.size() < 1) return "";
    innerParts[0].replace(#text "\u{FFFE}", "\"");
  };

  func buildMessageJson(msg : CTypes.ChatMessage) : Text {
    "{\"role\":\"" # chatRoleText(msg.role) # "\",\"content\":\"" # msg.content # "\"}";
  };

  public func buildGroqRequest(model : Text, history : [CTypes.ChatMessage], userMessage : Text) : Text {
    let systemMsg = "{\"role\":\"system\",\"content\":\"" # systemPrompt # "\"}";
    var messages = systemMsg;
    let histLen  = history.size();
    let startIdx : Nat = if (histLen > 10) (histLen - 10 : Nat) else 0;
    var i = startIdx;
    while (i < histLen) {
      messages := messages # "," # buildMessageJson(history[i]);
      i += 1;
    };
    messages := messages # ",{\"role\":\"user\",\"content\":\"" # userMessage # "\"}";
    "{\"model\":\"" # model # "\",\"messages\":[" # messages # "],\"max_tokens\":1024,\"temperature\":0.7}";
  };

  public func buildGeminiRequest(history : [CTypes.ChatMessage], userMessage : Text) : Text {
    // Build Gemini contents array — no separate system role, inject as first user turn
    let histLen  = history.size();
    let startIdx : Nat = if (histLen > 10) (histLen - 10 : Nat) else 0;
    var parts = "";
    var i = startIdx;
    while (i < histLen) {
      let msg = history[i];
      let roleStr = switch (msg.role) {
        case (#user)      "user";
        case (#assistant) "model";
        case (#sysPrompt) "user";
      };
      if (parts.size() > 0) parts := parts # ",";
      parts := parts # "{\"role\":\"" # roleStr # "\",\"parts\":[{\"text\":\"" # msg.content # "\"}]}";
      i += 1;
    };
    if (parts.size() > 0) parts := parts # ",";
    parts := parts # "{\"role\":\"user\",\"parts\":[{\"text\":\"" # userMessage # "\"}]}";
    "{\"contents\":[" # parts # "],\"generationConfig\":{\"maxOutputTokens\":1024,\"temperature\":0.7}}";
  };

  public func parseGroqResponse(json : Text) : Text {
    let needle  = "\"content\":\"";
    let content = extractJsonString(json, needle);
    content
      .replace(#text "\\n", "\n")
      .replace(#text "\\t", "  ");
  };

  public func parseGeminiResponse(json : Text) : Text {
    let needle = "\"text\":\"";
    let content = extractJsonString(json, needle);
    content
      .replace(#text "\\n", "\n")
      .replace(#text "\\t", "  ");
  };

  public func sessionKey(userId : Common.UserId) : Text {
    userId.toText();
  };

  public func getHistory(
    chatHistory : Map.Map<Text, CTypes.ChatHistoryEntry>,
    userId      : Common.UserId,
  ) : [CTypes.ChatMessage] {
    let key = sessionKey(userId);
    switch (chatHistory.get(key)) {
      case (?entry) entry.messages;
      case null     [];
    };
  };

  public func saveHistory(
    chatHistory : Map.Map<Text, CTypes.ChatHistoryEntry>,
    userId      : Common.UserId,
    messages    : [CTypes.ChatMessage],
  ) {
    let key = sessionKey(userId);
    let len = messages.size();
    let trimmed = if (len > 20) {
      List.fromArray<CTypes.ChatMessage>(messages).sliceToArray((len - 20 : Nat), len);
    } else { messages };
    chatHistory := Map.put(chatHistory, Text.hash(key), key, key, {
      sessionId = key;
      userId;
      messages  = trimmed;
      updatedAt = Time.now();
    });
  };

  public func callGroq(
    apiKey      : Text,
    model       : Text,
    history     : [CTypes.ChatMessage],
    userMessage : Text,
    transform   : IcHttp.Transform,
  ) : async { #ok : (Text, Text); #err : Text } {
    if (apiKey.isEmpty() or apiKey == "GROQ_API_KEY") {
      return #err("Groq API key not configured");
    };
    let url = "https://api.groq.com/openai/v1/chat/completions";
    let headers : [IcHttp.Header] = [
      { name = "Content-Type";  value = "application/json" },
      { name = "Authorization"; value = "Bearer " # apiKey },
    ];
    let body = buildGroqRequest(model, history, userMessage);
    try {
      let response = await IcHttp.httpPostRequest(url, headers, body, transform);
      let content  = parseGroqResponse(response);
      if (content.isEmpty()) {
        #err("Empty response from Groq");
      } else {
        #ok((content, model));
      };
    } catch (_) {
      #err("Groq API call failed");
    };
  };

  public func callOpenRouter(
    apiKey      : Text,
    model       : Text,
    history     : [CTypes.ChatMessage],
    userMessage : Text,
    transform   : IcHttp.Transform,
  ) : async { #ok : (Text, Text); #err : Text } {
    if (apiKey.isEmpty() or apiKey == "OPENROUTER_API_KEY") {
      return #err("OpenRouter API key not configured");
    };
    let url = "https://openrouter.ai/api/v1/chat/completions";
    let headers : [IcHttp.Header] = [
      { name = "Content-Type";          value = "application/json" },
      { name = "Authorization";         value = "Bearer " # apiKey },
      { name = "HTTP-Referer";          value = "https://argi.ai" },
      { name = "X-Title";               value = "Argi Ai" },
    ];
    let body = buildGroqRequest(model, history, userMessage);
    try {
      let response = await IcHttp.httpPostRequest(url, headers, body, transform);
      let content  = parseGroqResponse(response);
      if (content.isEmpty()) {
        #err("Empty response from OpenRouter");
      } else {
        #ok((content, model));
      };
    } catch (_) {
      #err("OpenRouter API call failed");
    };
  };

  public func callGemini(
    apiKey      : Text,
    model       : Text,
    history     : [CTypes.ChatMessage],
    userMessage : Text,
    transform   : IcHttp.Transform,
  ) : async { #ok : (Text, Text); #err : Text } {
    if (apiKey.isEmpty() or apiKey == "GEMINI_API_KEY") {
      return #err("Gemini API key not configured");
    };
    let url = "https://generativelanguage.googleapis.com/v1beta/models/" # model # ":generateContent?key=" # apiKey;
    let headers : [IcHttp.Header] = [
      { name = "Content-Type"; value = "application/json" },
    ];
    let body = buildGeminiRequest(history, userMessage);
    try {
      let response = await IcHttp.httpPostRequest(url, headers, body, transform);
      let content  = parseGeminiResponse(response);
      if (content.isEmpty()) {
        #err("Empty response from Gemini");
      } else {
        #ok((content, model));
      };
    } catch (_) {
      #err("Gemini API call failed");
    };
  };

  public func callPerplexity(
    apiKey      : Text,
    model       : Text,
    history     : [CTypes.ChatMessage],
    userMessage : Text,
    transform   : IcHttp.Transform,
  ) : async { #ok : (Text, Text); #err : Text } {
    if (apiKey.isEmpty() or apiKey == "PERPLEXITY_API_KEY") {
      return #err("Perplexity API key not configured");
    };
    let url = "https://api.perplexity.ai/chat/completions";
    let headers : [IcHttp.Header] = [
      { name = "Content-Type";  value = "application/json" },
      { name = "Authorization"; value = "Bearer " # apiKey },
    ];
    let body = buildGroqRequest(model, history, userMessage);
    try {
      let response = await IcHttp.httpPostRequest(url, headers, body, transform);
      let content  = parseGroqResponse(response);
      if (content.isEmpty()) {
        #err("Empty response from Perplexity");
      } else {
        #ok((content, model));
      };
    } catch (_) {
      #err("Perplexity API call failed");
    };
  };
};
