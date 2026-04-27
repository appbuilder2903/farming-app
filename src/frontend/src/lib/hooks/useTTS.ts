import { useAppStore } from "@/lib/store";
import { useCallback, useEffect, useRef, useState } from "react";

export interface TTSHook {
  speak: (text: string) => void;
  speakWithCallback: (text: string, onEnd: () => void) => void;
  speakList: (items: string[]) => void;
  stop: () => void;
  isSpeaking: boolean;
  isSupported: boolean;
}

/** Maps short language codes to BCP-47 tags for speechSynthesis */
const LANG_BCP47: Record<string, string> = {
  hi: "hi-IN",
  ta: "ta-IN",
  te: "te-IN",
  bn: "bn-IN",
  mr: "mr-IN",
  gu: "gu-IN",
  pa: "pa-IN",
  kn: "kn-IN",
  ml: "ml-IN",
  or: "or-IN",
  as: "as-IN",
  en: "en-IN",
};

function isSynthSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance !== "undefined"
  );
}

/** Pick the best available voice for the given BCP-47 language tag */
function pickVoice(bcp47: string): SpeechSynthesisVoice | null {
  if (!isSynthSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  // Exact match first
  const exact = voices.find((v) => v.lang === bcp47);
  if (exact) return exact;
  // Prefix match (e.g., "hi" in "hi-IN")
  const prefix = bcp47.split("-")[0];
  return voices.find((v) => v.lang.startsWith(prefix)) ?? null;
}

export function useTTS(): TTSHook {
  const lang = useAppStore((s) => s.lang);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const supported = isSynthSupported();
  // Voices may load async in Chrome; trigger re-render when ready
  const [, setVoicesLoaded] = useState(0);
  const queueRef = useRef<string[]>([]);
  const onEndRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!supported) return;
    const handler = () => setVoicesLoaded((n) => n + 1);
    window.speechSynthesis.addEventListener("voiceschanged", handler);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", handler);
    };
  }, [supported]);

  const stop = useCallback(() => {
    if (!supported) return;
    queueRef.current = [];
    onEndRef.current = null;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [supported]);

  const speakUtterance = useCallback(
    (text: string, onEnd?: () => void) => {
      if (!supported || !text.trim()) return;
      // Cancel any in-progress speech
      window.speechSynthesis.cancel();

      const bcp47 = LANG_BCP47[lang] ?? lang;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = bcp47;
      const voice = pickVoice(bcp47);
      if (voice) utterance.voice = voice;
      utterance.rate = 0.9; // Slightly slower for clarity
      utterance.pitch = 1;
      utterance.volume = 1;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        // Drain queue
        if (queueRef.current.length > 0) {
          const next = queueRef.current.shift()!;
          const isLast = queueRef.current.length === 0;
          speakUtterance(
            next,
            isLast ? (onEndRef.current ?? undefined) : undefined,
          );
        } else {
          onEnd?.();
          onEndRef.current = null;
        }
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        queueRef.current = [];
      };

      window.speechSynthesis.speak(utterance);
    },
    [supported, lang],
  );

  const speak = useCallback(
    (text: string) => {
      queueRef.current = [];
      onEndRef.current = null;
      speakUtterance(text);
    },
    [speakUtterance],
  );

  const speakWithCallback = useCallback(
    (text: string, onEnd: () => void) => {
      queueRef.current = [];
      onEndRef.current = onEnd;
      speakUtterance(text, onEnd);
    },
    [speakUtterance],
  );

  const speakList = useCallback(
    (items: string[]) => {
      if (!items.length) return;
      const [first, ...rest] = items;
      queueRef.current = rest;
      speakUtterance(first);
    },
    [speakUtterance],
  );

  // Stop speech when component unmounts
  useEffect(() => {
    return () => {
      if (supported) window.speechSynthesis.cancel();
    };
  }, [supported]);

  return {
    speak,
    speakWithCallback,
    speakList,
    stop,
    isSpeaking,
    isSupported: supported,
  };
}
