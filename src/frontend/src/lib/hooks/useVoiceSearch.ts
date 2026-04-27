import { useAppStore } from "@/lib/store";
import { useCallback, useEffect, useRef, useState } from "react";

interface VoiceSearchOptions {
  autoStart?: boolean;
  onResult?: (transcript: string) => void;
}

interface VoiceSearchState {
  isListening: boolean;
  transcript: string;
  error: string | null;
  isSupported: boolean;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
}

type SpeechRecognitionEvent = {
  results: SpeechRecognitionResultList;
  resultIndex: number;
};

type SpeechRecognitionErrorEvent = {
  error: string;
};

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: SpeechRecognitionEvent) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

interface WindowWithSpeech {
  SpeechRecognition?: new () => SpeechRecognitionInstance;
  webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
}

const BCP47_MAP: Record<string, string> = {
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

function getSpeechRecognition(): (new () => SpeechRecognitionInstance) | null {
  const w = window as WindowWithSpeech;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function useVoiceSearch(
  options: VoiceSearchOptions = {},
): VoiceSearchState {
  const lang = useAppStore((s) => s.lang);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recognizerRef = useRef<SpeechRecognitionInstance | null>(null);

  // Stable refs so callbacks never go stale
  const onResultRef = useRef(options.onResult);
  const autoStartRef = useRef(options.autoStart ?? false);

  useEffect(() => {
    onResultRef.current = options.onResult;
  }, [options.onResult]);

  const SR = getSpeechRecognition();
  const isSupported = SR !== null;

  const stopListening = useCallback(() => {
    recognizerRef.current?.stop();
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    if (!SR) {
      setError("Voice search not supported in this browser.");
      return;
    }
    setError(null);
    setTranscript("");

    const recognizer = new SR();
    recognizer.lang = BCP47_MAP[lang] ?? lang;
    recognizer.continuous = false;
    recognizer.interimResults = true;
    recognizer.maxAlternatives = 1;

    recognizer.onresult = (e: SpeechRecognitionEvent) => {
      let final = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i] as SpeechRecognitionResultList[number] & {
          isFinal?: boolean;
        };
        if (result?.isFinal && result[0]) {
          final += result[0].transcript;
        }
      }
      if (final) {
        setTranscript(final);
        onResultRef.current?.(final);
      }
    };

    recognizer.onerror = (e: SpeechRecognitionErrorEvent) => {
      setError(
        e.error === "not-allowed"
          ? "Microphone access denied. Allow mic to use voice search."
          : `Voice error: ${e.error}`,
      );
      setIsListening(false);
    };

    recognizer.onend = () => {
      setIsListening(false);
    };

    recognizerRef.current = recognizer;
    recognizer.start();
    setIsListening(true);
  }, [SR, lang]);

  const resetTranscript = useCallback(() => setTranscript(""), []);

  // Stable ref to startListening so the mount effect below never re-runs
  const startListeningRef = useRef(startListening);
  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  // Auto-start once on mount — uses refs to avoid stale dep warnings
  useEffect(() => {
    if (autoStartRef.current && getSpeechRecognition()) {
      startListeningRef.current();
    }
  }, []);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      recognizerRef.current?.stop();
    };
  }, []);

  return {
    isListening,
    transcript,
    error,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  };
}
