import Common "common";

/// AI chatbot session and message types.
module {
  /// Message role in a conversation.
  public type ChatRole = { #user; #assistant; #sysPrompt };

  /// A single message within a chat session.
  public type ChatMessage = {
    id        : Nat;
    sessionId : Text;
    userId    : Common.UserId;
    role      : ChatRole;
    content   : Text;
    modelUsed : Text;
    timestamp : Common.Timestamp;
  };

  /// A complete chat session with all messages.
  public type ChatSession = {
    id        : Text;
    userId    : Common.UserId;
    createdAt : Common.Timestamp;
    messages  : [ChatMessage];
  };

  /// Internal cache entry keyed by sessionId.
  public type ChatHistoryEntry = {
    sessionId : Text;
    userId    : Common.UserId;
    messages  : [ChatMessage];
    updatedAt : Common.Timestamp;
  };

  /// Configuration for a single AI model provider.
  public type ModelConfig = {
    modelId     : Text;
    provider    : Text;
    displayName : Text;
    /// Lower number = tried first during cascade fallback.
    priority    : Nat;
    isAvailable : Bool;
  };

  /// Simple message pair used in the public API boundary.
  public type ChatMessageInput = {
    role    : ChatRole;
    content : Text;
  };

  /// Response returned after an AI completion call.
  public type ChatResponse = {
    message : Text;
    model   : Text;
    error   : ?Text;
  };
};
