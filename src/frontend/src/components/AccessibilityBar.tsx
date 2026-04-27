import { useAppStore } from "@/lib/store";
import { useNavigate } from "@tanstack/react-router";
import { Mic, Volume2 } from "lucide-react";
import { useCallback, useRef, useState } from "react";

// Local speech recognition types (not relying on lib.dom globals)
interface SpeechRecognitionResultItem {
  transcript: string;
  confidence: number;
}
interface SpeechRecognitionResultList {
  length: number;
  item(index: number): {
    length: number;
    item(i: number): SpeechRecognitionResultItem;
    [0]: SpeechRecognitionResultItem;
  };
  [index: number]: {
    length: number;
    item(i: number): SpeechRecognitionResultItem;
    [0]: SpeechRecognitionResultItem;
  };
}
interface SpeechRecognitionEventData {
  results: SpeechRecognitionResultList;
  resultIndex: number;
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

function getSpeechRecognition(): SpeechRecognitionConstructor | null {
  const w = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

// Maps lang code → BCP-47 tag for speechSynthesis
function langToBCP47(lang: string): string {
  const map: Record<string, string> = {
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
    as: "as-IN",
    ur: "ur-PK",
    en: "en-IN",
    es: "es-ES",
    fr: "fr-FR",
    de: "de-DE",
    ar: "ar-SA",
    zh: "zh-CN",
    ja: "ja-JP",
    ko: "ko-KR",
    ru: "ru-RU",
    pt: "pt-BR",
  };
  return map[lang] ?? lang;
}

export function speakText(text: string, lang: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = langToBCP47(lang);
  utterance.rate = 0.9;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}

export function AccessibilityBar() {
  const lang = useAppStore((s) => s.lang);
  const navigate = useNavigate();
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const handleReadAloud = useCallback(() => {
    const mainEl = document.getElementById(
      "main-content",
    ) as HTMLElement | null;
    const text = mainEl?.innerText?.slice(0, 500) ?? "Argi Ai";
    speakText(text, lang);
  }, [lang]);

  const handleSpeak = useCallback(() => {
    const SR = getSpeechRecognition();
    if (!SR) {
      navigate({ to: "/chatbot" });
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const recognition = new SR();
    recognitionRef.current = recognition;
    recognition.lang = langToBCP47(lang);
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

  const speakLabel = (map: Record<string, string>) => map[lang] ?? map.en;

  return (
    <div
      className="flex items-center gap-2 px-3 h-12 bg-muted/40 border-b border-border/60 w-full shrink-0"
      data-ocid="accessibility_bar.panel"
      role="toolbar"
      aria-label="Accessibility tools"
    >
      {/* Read Aloud */}
      <button
        type="button"
        onClick={handleReadAloud}
        data-ocid="accessibility_bar.read_aloud_button"
        aria-label="Read page aloud"
        className="flex items-center gap-2 px-3 h-9 rounded-lg bg-card border border-border text-foreground hover:bg-primary/10 hover:border-primary/40 hover:text-primary transition-colors font-body text-sm font-medium min-w-[44px]"
      >
        <Volume2 size={18} className="shrink-0 text-primary" />
        <span className="hidden sm:inline text-xs font-semibold">
          {speakLabel({
            en: "Read Aloud",
            hi: "सुनें",
            ta: "கேளுங்கள்",
            te: "వినండి",
            kn: "ಕೇಳಿ",
            bn: "শুনুন",
            gu: "સાંભળો",
            mr: "ऐका",
            pa: "ਸੁਣੋ",
          })}
        </span>
      </button>

      {/* Speak to Ask */}
      <button
        type="button"
        onClick={handleSpeak}
        data-ocid="accessibility_bar.speak_button"
        aria-label="Speak to ask"
        aria-pressed={listening}
        className={`flex items-center gap-2 px-3 h-9 rounded-lg border font-body text-sm font-medium transition-colors min-w-[44px] ${
          listening
            ? "bg-red-500 border-red-500 text-white animate-pulse"
            : "bg-card border-border text-foreground hover:bg-primary/10 hover:border-primary/40 hover:text-primary"
        }`}
      >
        <Mic
          size={18}
          className={`shrink-0 ${listening ? "text-white" : "text-primary"}`}
        />
        <span className="hidden sm:inline text-xs font-semibold">
          {listening
            ? speakLabel({
                en: "Listening...",
                hi: "सुन रहे हैं...",
                ta: "கேட்கிறேன்...",
                te: "వింటున్నాను...",
                kn: "ಕೇಳುತ್ತಿದ್ದೇನೆ...",
                bn: "শুনছি...",
                gu: "સાંભળી રહ્યો...",
                mr: "ऐकतोय...",
                pa: "ਸੁਣ ਰਿਹਾ...",
              })
            : speakLabel({
                en: "Speak to Ask",
                hi: "बोलें",
                ta: "பேசுங்கள்",
                te: "మాట్లాడండి",
                kn: "ಮಾತನಾಡಿ",
                bn: "বলুন",
                gu: "બોલો",
                mr: "बोला",
                pa: "ਬੋਲੋ",
              })}
        </span>
      </button>

      {/* Current language indicator */}
      <div className="ml-auto hidden sm:flex items-center gap-1.5">
        <span className="text-xs text-muted-foreground font-body">
          {speakLabel({
            en: "English",
            hi: "हिन्दी",
            ta: "தமிழ்",
            te: "తెలుగు",
            kn: "ಕನ್ನಡ",
            bn: "বাংলা",
            gu: "ગુજરાતી",
            mr: "मराठी",
            pa: "ਪੰਜਾਬੀ",
          })}
        </span>
      </div>
    </div>
  );
}
