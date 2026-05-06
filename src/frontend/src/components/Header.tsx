import { t } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";
import { useInternetIdentity } from "@/lib/auth";
import { useNavigate } from "@tanstack/react-router";
import { LogOut, Menu, Mic, Moon, Settings, Sun, User } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { speakText } from "./AccessibilityBar";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { CurrencySelector } from "./CurrencySelector";
import { DataSavingToggle } from "./DataSavingToggle";
import { NetworkStatus } from "./NetworkStatus";

// Local speech recognition types
interface SpeechRecognitionResultItem {
  transcript: string;
  confidence: number;
}
interface SpeechRecognitionResultList {
  [index: number]: { [0]: SpeechRecognitionResultItem };
}
interface SpeechRecognitionEventData {
  results: SpeechRecognitionResultList;
}
interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventData) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionInstance;
}

function getSR(): SpeechRecognitionConstructor | null {
  const w = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const BCP47: Record<string, string> = {
  hi: "hi-IN",
  ta: "ta-IN",
  te: "te-IN",
  kn: "kn-IN",
  bn: "bn-IN",
  gu: "gu-IN",
  mr: "mr-IN",
  pa: "pa-IN",
  ml: "ml-IN",
  or: "or-IN",
  en: "en-IN",
};

export function Header() {
  const {
    lang,
    theme,
    toggleTheme,
    isAuthenticated,
    userName,
    role,
    clearAuth,
    setSidebarOpen,
  } = useAppStore();
  const { clear } = useInternetIdentity();
  const navigate = useNavigate();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node))
        setUserMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleLogout() {
    await clear();
    clearAuth();
    setUserMenuOpen(false);
  }

  const handleVoiceMic = useCallback(() => {
    const SR = getSR();
    if (!SR) {
      navigate({ to: "/chatbot" });
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const prompt =
      lang === "hi"
        ? "बोलिए..."
        : lang === "ta"
          ? "பேசுங்கள்..."
          : "Speak now...";
    speakText(prompt, lang);

    const recognition = new SR();
    recognitionRef.current = recognition;
    recognition.lang = BCP47[lang] ?? lang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: SpeechRecognitionEventData) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      if (transcript) {
        navigate({
          to: "/chatbot",
          search: { q: transcript } as Record<string, string>,
        });
      }
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
    setListening(true);
  }, [lang, listening, navigate]);

  const initials = userName ? userName.slice(0, 2).toUpperCase() : "?";
  const roleBadge =
    role === "admin" ? "Admin" : role === "farmer" ? "Farmer" : "Guest";

  return (
    <header
      className="sticky top-0 z-30 bg-card border-b border-border shadow-subtle flex items-center justify-between px-3 h-14"
      data-ocid="header.panel"
    >
      {/* Left: mobile menu + logo */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          data-ocid="header.menu_button"
          className="lg:hidden p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>
        <div className="hidden sm:flex items-center gap-2">
          <img
            src="/logo.jpg"
            alt="cropwis.ai logo"
            className="h-7 w-7 rounded-md object-cover"
          />
          <span className="font-display font-bold text-primary text-base">
            cropwis.ai
          </span>
        </div>
      </div>

      {/* Center: PROMINENT mic button */}
      <button
        type="button"
        onClick={handleVoiceMic}
        data-ocid="header.voice_mic_button"
        aria-label={listening ? "Stop listening" : "Speak to search"}
        aria-pressed={listening}
        className={`flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-200 shadow-md ${
          listening
            ? "bg-red-500 border-red-400 text-white scale-110 animate-pulse"
            : "bg-primary border-primary/60 text-primary-foreground hover:scale-105 hover:shadow-lg active:scale-95"
        }`}
      >
        <Mic size={24} strokeWidth={2} />
      </button>

      {/* Right: controls */}
      <div className="flex items-center gap-1">
        <LanguageSwitcher />
        <CurrencySelector />
        <DataSavingToggle />

        <button
          type="button"
          onClick={toggleTheme}
          data-ocid="header.theme_toggle"
          className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-smooth"
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
          {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        {/* Network Status - Only show on larger screens */}
        <div className="hidden lg:block">
          <NetworkStatus />
        </div>

        {isAuthenticated ? (
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              data-ocid="header.user_menu_button"
              className="flex items-center gap-1.5 px-1.5 py-1 rounded-md hover:bg-muted/50 transition-smooth"
              aria-expanded={userMenuOpen}
              aria-haspopup="menu"
            >
              <div className="w-8 h-8 rounded-full bg-primary/15 text-primary flex items-center justify-center text-xs font-display font-bold">
                {initials}
              </div>
            </button>

            <AnimatePresence>
              {userMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  data-ocid="header.user_dropdown_menu"
                  className="absolute right-0 top-full mt-1 w-44 bg-popover border border-border rounded-lg shadow-elevated z-50 py-1 overflow-hidden"
                  role="menu"
                >
                  <div className="px-3 py-2 border-b border-border">
                    <p className="text-xs font-display font-semibold text-foreground truncate">
                      {userName || "User"}
                    </p>
                    <p className="text-xs text-muted-foreground">{roleBadge}</p>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    data-ocid="header.profile_link"
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-muted/60 transition-colors"
                  >
                    <User size={14} />
                    {t("profile", lang)}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    data-ocid="header.settings_link"
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-muted/60 transition-colors"
                  >
                    <Settings size={14} />
                    {t("settings", lang)}
                  </button>
                  <div className="border-t border-border my-1" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    data-ocid="header.logout_button"
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    <LogOut size={14} />
                    {t("logout", lang)}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
            <User size={14} className="text-muted-foreground" />
          </div>
        )}
      </div>
    </header>
  );
}
