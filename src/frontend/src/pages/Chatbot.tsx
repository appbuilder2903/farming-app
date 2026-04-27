import { createActor } from "@/backend";
import type {
  ChatMessage as BackendChatMessage,
  ChatMessageInput,
} from "@/backend";
import { ChatRole } from "@/backend";
import {
  type AIModel,
  type GroqMessage,
  getDefaultModel,
  isFaqModeActive,
  sendGroqMessage,
} from "@/lib/api/groq";
import { ALL_MODELS, type ModelCategory } from "@/lib/api/models";
import { useLowcProtection } from "@/lib/hooks/useLowcProtection";
import { useVoiceSearch } from "@/lib/hooks/useVoiceSearch";
import { generateNonce, getNowTimestamp } from "@/lib/lowcProtection";
import { useAppStore } from "@/lib/store";
import { isSupabaseConfigured, supabaseSaveChatMessage } from "@/lib/supabase";
import { useActor } from "@/lib/icp";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bot,
  ChevronDown,
  CloudRain,
  Info,
  Leaf,
  Loader2,
  Mic,
  MicOff,
  Send,
  Sprout,
  Trash2,
  Wheat,
  WifiOff,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

// ─── Types ─────────────────────────────────────────────────────────────────────

interface ChatEntry {
  id: string;
  role: "user" | "bot";
  content: string;
  timestamp: Date;
  model?: string;
  isFaqMode?: boolean;
}

// ─── Quick preset questions ───────────────────────────────────────────────────

const QUICK_QUESTIONS = [
  { text: "मेरी फसल में कीड़े हैं 🐛" },
  { text: "आज मौसम कैसा है? 🌤️" },
  { text: "गेहूं का सही दाम क्या है? 💰" },
  { text: "कौन सी खाद डालूं? 🌱" },
  { text: "पानी कब दें? 💧" },
  { text: "फसल बीमा कैसे लें? 📋" },
  { text: "PM Kisan में पैसे कब आएंगे? 🏛️" },
  { text: "धान की बुवाई कब करें? 🌾" },
  { text: "पत्तियाँ पीली हो रही हैं 🍃" },
  { text: "मिट्टी जाँच कैसे करें? 🌍" },
];

// ─── Quick Hindi voice prompts for illiterate-first UX ────────────────────────

const HINDI_VOICE_PROMPTS = [
  { text: "मेरी फसल में बीमारी है", icon: Leaf },
  { text: "आज मंडी भाव क्या है", icon: Wheat },
  { text: "क्या करें खेत में", icon: Sprout },
  { text: "मौसम कैसा है", icon: CloudRain },
];

// ─── Capability cards ─────────────────────────────────────────────────────────

const CAPABILITY_CARDS = [
  { emoji: "🌾", title: "फसल की देखभाल", desc: "रोग, खाद, सिंचाई" },
  { emoji: "🌤️", title: "मौसम सलाह", desc: "बारिश, तापमान, अलर्ट" },
  { emoji: "💰", title: "मंडी भाव", desc: "ताज़े दाम, बाज़ार जानकारी" },
  { emoji: "🏛️", title: "सरकारी योजनाएं", desc: "PM Kisan, PMFBY, KCC" },
];

// ─── Live search detection ────────────────────────────────────────────────────

function isLiveSearchQuery(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    lower.includes("today") ||
    lower.includes("आज") ||
    lower.includes("price") ||
    lower.includes("भाव") ||
    lower.includes("rate") ||
    lower.includes("news") ||
    lower.includes("खबर") ||
    lower.includes("current") ||
    lower.includes("latest") ||
    lower.includes("ताजा") ||
    lower.includes("live") ||
    lower.includes("now") ||
    lower.includes("abhi")
  );
}

// ─── Full Model Selector ──────────────────────────────────────────────────────

const _MODEL_GROUPS = [
  { label: "Fast (Groq)", category: "chat" as ModelCategory, emoji: "⚡" },
  {
    label: "Search (Perplexity)",
    category: "search" as ModelCategory,
    emoji: "🔍",
  },
];

function FullModelSelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (m: AIModel) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    }
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const currentModel = ALL_MODELS.find((m) => m.id === value);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex items-center gap-1.5 text-xs text-primary font-medium hover:opacity-80 transition-smooth"
        data-ocid="chatbot.model_selector_toggle"
        aria-label="Select AI model"
        aria-expanded={open}
      >
        <Zap size={12} className="flex-shrink-0" />
        <span className="max-w-[120px] truncate">
          {currentModel?.displayName ?? "Select Model"}
        </span>
        <ChevronDown
          size={11}
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 top-full mt-1 z-50 w-72 bg-card border border-border rounded-2xl shadow-xl overflow-hidden"
            data-ocid="chatbot.model_dropdown"
          >
            <div className="max-h-80 overflow-y-auto">
              {/* Groq — fast models first */}
              {[
                "groq",
                "perplexity",
                "gemini",
                "openai",
                "openrouter",
                "bytez",
                "oxlo",
                "longcat",
                "faq",
              ].map((provider) => {
                const models = ALL_MODELS.filter(
                  (m) => m.provider === provider && m.category.includes("chat"),
                );
                if (!models.length) return null;
                const providerLabel: Record<string, string> = {
                  groq: "⚡ Groq (Fast)",
                  perplexity: "🔍 Perplexity (Live Search)",
                  gemini: "✨ Gemini (Google)",
                  openai: "🤖 OpenAI (GPT)",
                  openrouter: "🔀 OpenRouter (50+ Models)",
                  bytez: "🔷 Bytez AI",
                  oxlo: "🟣 Oxlo AI",
                  longcat: "🐱 Longcat AI",
                  faq: "📚 Offline FAQ",
                };
                return (
                  <div key={provider}>
                    <p className="px-3 py-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wide bg-muted/30 sticky top-0">
                      {providerLabel[provider] ?? provider}
                    </p>
                    {models.map((model) => (
                      <button
                        key={model.id}
                        type="button"
                        onClick={() => {
                          onChange(model.id as AIModel);
                          setOpen(false);
                        }}
                        data-ocid={`chatbot.model_option.${model.id.replace(/\//g, "-")}`}
                        className={`w-full flex items-start gap-2 px-3 py-2 text-left hover:bg-muted/50 transition-colors ${value === model.id ? "bg-primary/10" : ""}`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-foreground truncate">
                            {model.displayName}
                          </p>
                          {model.description && (
                            <p className="text-[10px] text-muted-foreground line-clamp-1">
                              {model.description}
                            </p>
                          )}
                        </div>
                        {value === model.id && (
                          <span className="text-primary text-xs">✓</span>
                        )}
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── FAQ Mode Banner ──────────────────────────────────────────────────────────

function FaqBanner() {
  return (
    <div
      className="flex items-start gap-2 mx-4 mt-2 mb-1 px-3 py-2 rounded-xl bg-secondary/20 border border-secondary/30 text-xs text-muted-foreground"
      data-ocid="chatbot.faq_mode_banner"
    >
      <Info size={13} className="text-secondary flex-shrink-0 mt-0.5" />
      <span>
        <span className="font-semibold text-foreground">Basic mode</span> —
        showing common answers. Set{" "}
        <code className="bg-muted px-1 rounded text-[10px]">
          VITE_GROQ_API_KEY
        </code>{" "}
        for full AI.
      </span>
    </div>
  );
}

// ─── Typing indicator ─────────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <div className="flex items-start gap-2" data-ocid="chatbot.loading_state">
      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
        <Bot size={16} className="text-primary" />
      </div>
      <div className="bg-muted rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="w-2 h-2 rounded-full bg-muted-foreground/60 inline-block"
            animate={{ y: [0, -6, 0] }}
            transition={{
              repeat: Number.POSITIVE_INFINITY,
              duration: 0.8,
              delay: i * 0.15,
            }}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Message bubble ────────────────────────────────────────────────────────────

function MessageBubble({ entry }: { entry: ChatEntry }) {
  const isUser = entry.role === "user";
  const timeStr = entry.timestamp.toLocaleTimeString("hi-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  function renderContent(text: string) {
    return text.split("\n").map((line, idx) => {
      const boldLine = line.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
      const key = `line-${idx}-${boldLine.length}`;
      return (
        <span
          key={key}
          className="block leading-relaxed"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: static content only
          dangerouslySetInnerHTML={{ __html: boldLine }}
        />
      );
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`flex items-end gap-2 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mb-5">
          <Bot size={16} className="text-primary" />
        </div>
      )}
      <div
        className={`flex flex-col gap-1 max-w-[82%] ${isUser ? "items-end" : "items-start"}`}
      >
        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed break-words ${
            isUser
              ? "message-bubble message-user rounded-tr-sm"
              : "message-bubble message-bot rounded-tl-sm"
          }`}
        >
          {isUser ? entry.content : renderContent(entry.content)}
        </div>
        <div className="flex items-center gap-1.5 px-1">
          <span className="text-[10px] text-muted-foreground">{timeStr}</span>
          {entry.isFaqMode && (
            <span className="text-[9px] text-secondary bg-secondary/10 px-1.5 py-0.5 rounded-full">
              FAQ
            </span>
          )}
          {entry.model && !entry.isFaqMode && (
            <span className="text-[9px] text-primary/60 bg-primary/5 px-1.5 py-0.5 rounded-full">
              {entry.model.split("/").pop()?.split("-")[0] ??
                entry.model.split("-")[0]}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Welcome screen ────────────────────────────────────────────────────────────

function WelcomeScreen({
  onQuickQuestion,
  faqMode,
}: {
  onQuickQuestion: (q: string) => void;
  faqMode: boolean;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center flex-1 px-4 py-6 text-center space-y-5"
      data-ocid="chatbot.welcome_section"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center shadow-lg"
      >
        <Bot size={40} className="text-primary-foreground" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="space-y-1.5"
      >
        <h2 className="font-display font-bold text-xl text-foreground">
          नमस्ते! मैं आपका कृषि सहायक हूं।
        </h2>
        <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
          खेती के बारे में कुछ भी पूछें — हिंदी या English में।
        </p>
        {faqMode && (
          <p className="text-xs text-secondary bg-secondary/10 px-3 py-1 rounded-full inline-block">
            📚 Basic mode — आम सवालों के तैयार जवाब
          </p>
        )}
      </motion.div>

      {/* Hindi voice prompts for illiterate farmers */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-2 gap-2 w-full max-w-sm"
      >
        {HINDI_VOICE_PROMPTS.map((p) => {
          const Icon = p.icon;
          return (
            <button
              key={p.text}
              type="button"
              onClick={() => onQuickQuestion(p.text)}
              className="flex items-center gap-2 px-3 py-3.5 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm font-semibold hover:bg-primary/20 active:scale-95 transition-smooth"
              data-ocid={`chatbot.hindi_prompt.${p.text.slice(0, 15)}`}
            >
              <Icon size={16} className="flex-shrink-0" />
              <span className="text-left leading-tight">{p.text}</span>
            </button>
          );
        })}
      </motion.div>

      {/* Capability cards */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="grid grid-cols-4 gap-2 w-full max-w-sm"
      >
        {CAPABILITY_CARDS.map((card) => (
          <div
            key={card.title}
            className="bg-card border border-border rounded-2xl p-2 flex flex-col items-center gap-1 text-center"
          >
            <span className="text-xl">{card.emoji}</span>
            <p className="font-display font-semibold text-[10px] text-foreground leading-tight">
              {card.title}
            </p>
          </div>
        ))}
      </motion.div>

      {/* Quick question chips */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
        className="w-full space-y-2"
      >
        <p className="text-xs text-muted-foreground font-medium">
          आम सवाल — टैप करके पूछें:
        </p>
        <div
          className="flex flex-wrap gap-2 justify-center max-h-32 overflow-y-auto"
          style={{ scrollbarWidth: "thin" }}
        >
          {QUICK_QUESTIONS.map((q, i) => (
            <button
              key={q.text}
              type="button"
              onClick={() => onQuickQuestion(q.text)}
              className="quick-action-button text-xs px-3 py-2 w-auto"
              data-ocid={`chatbot.quick_question.${i + 1}`}
            >
              {q.text}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

// ─── Backend hooks ─────────────────────────────────────────────────────────────

function useChatHistory() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<BackendChatMessage[]>({
    queryKey: ["chatHistory"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getChatHistory();
    },
    enabled: !!actor && !isFetching,
    staleTime: 60_000,
  });
}

function useClearHistory() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) return;
      await actor.clearChatHistory(generateNonce(), BigInt(getNowTimestamp()));
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["chatHistory"] }),
  });
}

function useSendBackendMessage() {
  const { actor } = useActor(createActor);
  return useCallback(
    async (message: string, history: ChatMessageInput[]) => {
      if (!actor) throw new Error("No actor");
      return actor.sendChatMessage(
        message,
        history,
        generateNonce(),
        BigInt(getNowTimestamp()),
      );
    },
    [actor],
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function ChatbotPage() {
  const addToast = useAppStore((s) => s.addToast);
  const userPrincipal = useAppStore((s) => s.userPrincipal);
  const { withProtection } = useLowcProtection();

  const faqMode = isFaqModeActive();
  const [selectedModel, setSelectedModel] = useState<AIModel>(getDefaultModel);
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [sessionId] = useState(
    () => `session_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
  );

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const voice = useVoiceSearch();
  const { data: backendHistory = [] } = useChatHistory();
  const clearHistory = useClearHistory();
  const sendBackend = useSendBackendMessage();

  // ── Load history from backend (once) ─────────────────────────────────────
  useEffect(() => {
    if (historyLoaded || !backendHistory.length) return;
    const hydrated: ChatEntry[] = backendHistory.map((m, i) => ({
      id: `history-${i}`,
      role: m.role === "user" ? "user" : "bot",
      content: m.content,
      timestamp: new Date(),
    }));
    setMessages(hydrated);
    setHistoryLoaded(true);
  }, [backendHistory, historyLoaded]);

  // ── Online / offline ──────────────────────────────────────────────────────
  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  // ── Voice transcript → input ──────────────────────────────────────────────
  useEffect(() => {
    if (voice.transcript && !voice.isListening) {
      setInputText(voice.transcript);
      voice.resetTranscript();
      textareaRef.current?.focus();
    }
  }, [voice.transcript, voice.isListening, voice.resetTranscript]);

  // ── Auto-grow textarea ────────────────────────────────────────────────────
  function handleTextareaInput(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setInputText(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }

  // ── Auto-select Perplexity for live search queries ─────────────────────────
  function autoSelectModel(text: string): AIModel {
    if (isLiveSearchQuery(text)) {
      const sonarModel = ALL_MODELS.find(
        (m) => m.id === "perplexity/sonar-online",
      );
      if (sonarModel && import.meta.env.VITE_PERPLEXITY_API_KEY) {
        return "perplexity/sonar-online";
      }
    }
    return selectedModel;
  }

  // ── Send message ──────────────────────────────────────────────────────────
  async function handleSend(text?: string) {
    const msg = (text ?? inputText).trim();
    if (!msg || isSending) return;

    // LOWC: deduplicate — prevents double-send on slow tap
    const allowed = await withProtection(
      "chatbot-send",
      async () => true,
      1000,
    );
    if (allowed === null) return;

    const userEntry: ChatEntry = {
      id: `user-${Date.now()}`,
      role: "user",
      content: msg,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userEntry]);
    setInputText("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setIsSending(true);
    setTimeout(
      () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }),
      50,
    );

    // Auto-detect live search and switch model
    const effectiveModel =
      faqMode || isOffline ? ("faq-mode" as AIModel) : autoSelectModel(msg);

    const historySlice = messages.slice(-8);
    const groqHistory: GroqMessage[] = historySlice.map((m) => ({
      role: m.role === "user" ? "user" : "assistant",
      content: m.content,
    }));
    groqHistory.push({ role: "user", content: msg });

    try {
      let responseText = "";
      let model = "";
      let isFaqModeReply = false;

      if (faqMode || isOffline) {
        const res = await sendGroqMessage(groqHistory, undefined, "faq-mode");
        responseText = res.message;
        model = "faq-mode";
        isFaqModeReply = true;
      } else {
        // Try chosen model
        const res = await sendGroqMessage(
          groqHistory,
          undefined,
          effectiveModel,
        );
        if (res.error && !res.message) {
          // Failover toast
          addToast({
            type: "info",
            title: "Switching to Groq Llama",
            message: "Auto-failover activated",
            duration: 3000,
          });
          // Try backend actor
          try {
            const backendHistoryPayload: ChatMessageInput[] = historySlice.map(
              (m) => ({
                role: m.role === "user" ? ChatRole.user : ChatRole.assistant,
                content: m.content,
              }),
            );
            const backendRes = await sendBackend(msg, backendHistoryPayload);
            responseText = backendRes.message ?? "";
            model = backendRes.model ?? "backend";
          } catch {
            // Final fallback: FAQ
            const faqRes = await sendGroqMessage(
              groqHistory,
              undefined,
              "faq-mode",
            );
            responseText = faqRes.message;
            model = "faq-mode";
            isFaqModeReply = true;
          }
        } else {
          responseText = res.message;
          model = res.model;
          isFaqModeReply = res.isFaqMode ?? false;
        }
      }

      const botEntry: ChatEntry = {
        id: `bot-${Date.now()}`,
        role: "bot",
        content: responseText || "माफ करें, अभी जवाब नहीं मिला। फिर कोशिश करें।",
        timestamp: new Date(),
        model,
        isFaqMode: isFaqModeReply,
      };
      setMessages((prev) => [...prev, botEntry]);
      setTimeout(
        () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }),
        50,
      );

      // TTS: speak AI response
      if ("speechSynthesis" in window && responseText) {
        const snippet = responseText.slice(0, 200);
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(snippet);
        u.lang = "hi-IN";
        u.rate = 0.9;
        window.speechSynthesis.speak(u);
      }

      // Shadow-write to Supabase
      if (isSupabaseConfigured()) {
        void supabaseSaveChatMessage({
          session_id: sessionId,
          user_id: userPrincipal || "anonymous",
          messages: [...messages, userEntry, botEntry].map((m) => ({
            role: m.role,
            content: m.content,
            timestamp: m.timestamp.toISOString(),
          })),
          model,
        });
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Error";
      const faqRes = await sendGroqMessage(groqHistory, undefined, "faq-mode");
      const botEntry: ChatEntry = {
        id: `bot-err-${Date.now()}`,
        role: "bot",
        content:
          faqRes.message ||
          "माफ करें, अभी जवाब नहीं मिल पाया। थोड़ी देर बाद फिर कोशिश करें।",
        timestamp: new Date(),
        isFaqMode: true,
      };
      setMessages((prev) => [...prev, botEntry]);
      if (!faqRes.message) {
        addToast({ type: "error", title: "जवाब नहीं मिला", message: errMsg });
      }
      setTimeout(
        () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }),
        50,
      );
    } finally {
      setIsSending(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  }

  async function handleClearHistory() {
    setMessages([]);
    setHistoryLoaded(false);
    clearHistory.mutate();
    addToast({ type: "info", title: "बातचीत साफ हो गई" });
  }

  const showWelcome = messages.length === 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="flex flex-col h-[calc(100vh-64px)] max-h-[calc(100vh-64px)]"
      data-ocid="chatbot.page"
    >
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0">
            <Bot size={22} className="text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display font-bold text-base text-foreground leading-tight">
              कृषि सहायक AI
            </h1>
            <div className="flex items-center gap-2">
              {faqMode ? (
                <span className="text-xs text-secondary">
                  📚 Basic FAQ mode
                </span>
              ) : (
                <FullModelSelector
                  value={selectedModel}
                  onChange={setSelectedModel}
                />
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isOffline && (
            <div
              className="flex items-center gap-1 text-xs text-destructive bg-destructive/10 px-2 py-1 rounded-full"
              data-ocid="chatbot.offline_indicator"
            >
              <WifiOff size={12} />
              <span>ऑफलाइन</span>
            </div>
          )}
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => void handleClearHistory()}
              disabled={clearHistory.isPending}
              className="w-10 h-10 rounded-xl border border-border bg-background hover:bg-muted/40 flex items-center justify-center transition-smooth"
              aria-label="बातचीत साफ करें"
              data-ocid="chatbot.clear_history_button"
            >
              {clearHistory.isPending ? (
                <Loader2
                  size={16}
                  className="animate-spin text-muted-foreground"
                />
              ) : (
                <Trash2 size={16} className="text-muted-foreground" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* ── FAQ mode banner ─────────────────────────────────────────────────── */}
      {faqMode && messages.length === 0 && <FaqBanner />}

      {/* ── Quick actions bar (when history exists) ─────────────────────────── */}
      {messages.length > 0 && (
        <div
          className="flex gap-2 overflow-x-auto px-4 py-2 flex-shrink-0"
          data-ocid="chatbot.quick_questions_bar"
          style={{ scrollbarWidth: "none" }}
        >
          {QUICK_QUESTIONS.slice(0, 8).map((q, i) => (
            <button
              key={q.text}
              type="button"
              onClick={() => void handleSend(q.text)}
              disabled={isSending}
              className="flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-smooth disabled:opacity-50 flex-shrink-0"
              data-ocid={`chatbot.quick_action.${i + 1}`}
            >
              {q.text}
            </button>
          ))}
        </div>
      )}

      {/* ── Messages area ───────────────────────────────────────────────────── */}
      <div
        className="chat-messages flex-1 overflow-y-auto"
        data-ocid="chatbot.messages_list"
      >
        {showWelcome ? (
          <WelcomeScreen
            onQuickQuestion={(q) => void handleSend(q)}
            faqMode={faqMode}
          />
        ) : (
          <div className="space-y-4 px-2">
            <AnimatePresence initial={false}>
              {messages.map((entry) => (
                <MessageBubble key={entry.id} entry={entry} />
              ))}
              {isSending && <TypingIndicator key="typing" />}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* ── Input area ──────────────────────────────────────────────────────── */}
      <div
        className="chat-input-area flex-shrink-0 bg-card relative"
        data-ocid="chatbot.input_area"
      >
        {/* Voice listening indicator */}
        <AnimatePresence>
          {voice.isListening && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="absolute -top-14 left-0 right-0 mx-4 bg-primary/10 border border-primary/20 rounded-xl p-2 flex items-center gap-2 text-sm text-primary"
              data-ocid="chatbot.listening_indicator"
            >
              <span className="flex gap-0.5">
                {[1, 2, 3, 4].map((b) => (
                  <motion.span
                    key={b}
                    animate={{ scaleY: [0.5, 1.5, 0.5] }}
                    transition={{
                      repeat: Number.POSITIVE_INFINITY,
                      duration: 0.8,
                      delay: b * 0.15,
                    }}
                    className="w-1 h-4 rounded-full bg-primary inline-block origin-center"
                  />
                ))}
              </span>
              <span>बोलकर बताएं...</span>
              <button
                type="button"
                onClick={voice.stopListening}
                className="ml-auto"
                aria-label="रुकें"
              >
                <X size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Textarea + buttons */}
        <div className="flex items-end gap-2 w-full">
          <textarea
            ref={textareaRef}
            value={inputText}
            onChange={handleTextareaInput}
            onKeyDown={handleKeyDown}
            placeholder="खेती के बारे में पूछें... / Ask about farming..."
            rows={1}
            disabled={isSending}
            className="flex-1 min-h-[44px] max-h-[120px] px-4 py-3 rounded-2xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 transition-smooth disabled:opacity-60"
            data-ocid="chatbot.message_input"
          />

          {voice.isSupported && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.93 }}
              onClick={
                voice.isListening ? voice.stopListening : voice.startListening
              }
              className={`voice-input-button flex-shrink-0 ${voice.isListening ? "bg-destructive text-destructive-foreground animate-pulse" : ""}`}
              aria-label={voice.isListening ? "रुकें" : "आवाज़ से पूछें"}
              data-ocid="chatbot.voice_button"
            >
              {voice.isListening ? <MicOff size={20} /> : <Mic size={20} />}
            </motion.button>
          )}

          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.93 }}
            onClick={() => void handleSend()}
            disabled={!inputText.trim() || isSending}
            className="w-12 h-12 rounded-full gradient-primary text-primary-foreground flex items-center justify-center flex-shrink-0 disabled:opacity-50 transition-smooth shadow-sm"
            aria-label="भेजें"
            data-ocid="chatbot.send_button"
          >
            {isSending ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Send size={20} />
            )}
          </motion.button>
        </div>

        {voice.error && (
          <p className="text-xs text-destructive mt-1 w-full">{voice.error}</p>
        )}
      </div>
    </motion.div>
  );
}
