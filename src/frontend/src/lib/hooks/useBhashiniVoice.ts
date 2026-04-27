import { useAppStore } from "@/lib/store";
import { useCallback, useRef, useState } from "react";

const BHASHINI_KEY_STORAGE = "argi_bhashini_key";

export function getBhashiniKey(): string | null {
  try {
    return localStorage.getItem(BHASHINI_KEY_STORAGE);
  } catch {
    return null;
  }
}

export function setBhashiniKey(key: string): void {
  try {
    localStorage.setItem(BHASHINI_KEY_STORAGE, key);
  } catch {
    // ignore
  }
}

// Map BCP-47 language codes to Bhashini service language codes
const BHASHINI_LANG_MAP: Record<string, string> = {
  hi: "hi",
  "hi-IN": "hi",
  bn: "bn",
  "bn-IN": "bn",
  te: "te",
  "te-IN": "te",
  mr: "mr",
  "mr-IN": "mr",
  ta: "ta",
  "ta-IN": "ta",
  gu: "gu",
  "gu-IN": "gu",
  kn: "kn",
  "kn-IN": "kn",
  ml: "ml",
  "ml-IN": "ml",
  pa: "pa",
  "pa-IN": "pa",
  or: "or",
  "or-IN": "or",
  as: "as",
  "as-IN": "as",
  ur: "ur",
  "ur-IN": "ur",
  en: "en",
  "en-US": "en",
  "en-IN": "en",
};

function toBhashiniLang(lang: string): string {
  return (
    BHASHINI_LANG_MAP[lang] ?? BHASHINI_LANG_MAP[lang.split("-")[0]] ?? "hi"
  );
}

async function audioBufferToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1] ?? result;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function transcribeWithBhashini(
  audioBlob: Blob,
  lang: string,
  apiKey: string,
): Promise<string> {
  const audioBase64 = await audioBufferToBase64(audioBlob);

  const body = {
    pipelineTasks: [
      {
        taskType: "asr",
        config: {
          serviceId: "ai4bharat/whisper-medium-hi--gpu--t4",
          language: { sourceLanguage: toBhashiniLang(lang) },
          audioFormat: "wav",
          samplingRate: 16000,
          postProcessors: null,
        },
      },
    ],
    inputData: {
      audio: [{ audioContent: audioBase64 }],
    },
  };

  const res = await fetch(
    "https://api.dhruva.ai4bharat.org/services/inference/pipeline",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: apiKey,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    },
  );

  if (!res.ok) throw new Error(`Bhashini ASR error ${res.status}`);
  const json = await res.json();

  const transcript =
    json?.pipelineResponse?.[0]?.output?.[0]?.source ??
    json?.output?.[0]?.source;

  if (!transcript || typeof transcript !== "string") {
    throw new Error("Empty transcript from Bhashini");
  }

  return transcript as string;
}

interface WindowWithSpeech {
  SpeechRecognition?: new () => {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    start: () => void;
    stop: () => void;
    onresult:
      | ((e: {
          results: SpeechRecognitionResultList;
          resultIndex: number;
        }) => void)
      | null;
    onerror: ((e: { error: string }) => void) | null;
    onend: (() => void) | null;
  };
  webkitSpeechRecognition?: new () => {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    start: () => void;
    stop: () => void;
    onresult:
      | ((e: {
          results: SpeechRecognitionResultList;
          resultIndex: number;
        }) => void)
      | null;
    onerror: ((e: { error: string }) => void) | null;
    onend: (() => void) | null;
  };
}

function fallbackToWebSpeech(
  lang: string,
  onResult: (t: string) => void,
  onError: (e: string) => void,
  onEnd: () => void,
): (() => void) | null {
  const w = window as WindowWithSpeech;
  const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!SR) return null;

  const recognizer = new SR();
  recognizer.lang = lang;
  recognizer.continuous = false;
  recognizer.interimResults = false;

  recognizer.onresult = (e) => {
    let text = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r?.[0]?.transcript) text += r[0].transcript;
    }
    if (text) onResult(text);
  };
  recognizer.onerror = (e) => onError(e.error);
  recognizer.onend = onEnd;
  recognizer.start();

  return () => recognizer.stop();
}

export interface BhashiniVoiceState {
  isListening: boolean;
  transcript: string;
  error: string | null;
  isSupported: boolean;
  provider: "bhashini" | "webspeech" | null;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
}

export function useBhashiniVoice(): BhashiniVoiceState {
  const lang = useAppStore((s) => s.lang);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [provider, setProvider] = useState<"bhashini" | "webspeech" | null>(
    null,
  );

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const stopFallbackRef = useRef<(() => void) | null>(null);

  const isSupported =
    !!getBhashiniKey() ||
    !!(
      typeof window !== "undefined" &&
      ((window as WindowWithSpeech).SpeechRecognition ||
        (window as WindowWithSpeech).webkitSpeechRecognition)
    );

  const stopListening = useCallback(() => {
    // Stop MediaRecorder (Bhashini path)
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    // Stop Web Speech fallback
    stopFallbackRef.current?.();
    stopFallbackRef.current = null;
    setIsListening(false);
  }, []);

  const startListening = useCallback(async () => {
    setError(null);
    setTranscript("");
    const bhashiniKey = getBhashiniKey();

    if (bhashiniKey) {
      // Bhashini path — record via MediaRecorder
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
        chunksRef.current = [];

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };

        recorder.onstop = async () => {
          for (const t of stream.getTracks()) t.stop();
          const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" });
          try {
            const text = await transcribeWithBhashini(
              audioBlob,
              lang,
              bhashiniKey,
            );
            setTranscript(text);
            setProvider("bhashini");
          } catch (bhashiniErr) {
            console.warn(
              "Bhashini ASR failed, falling back to Web Speech:",
              bhashiniErr,
            );
            // Bhashini failed — attempt Web Speech fallback
            const stop = fallbackToWebSpeech(
              lang,
              (t) => {
                setTranscript(t);
                setProvider("webspeech");
              },
              (e) => {
                setError(`Voice error: ${e}`);
                setIsListening(false);
              },
              () => setIsListening(false),
            );
            if (stop) {
              stopFallbackRef.current = stop;
              return; // stay "listening"
            }
            setError("माफ करें, आवाज़ नहीं पहचानी जा सकी।");
          }
          setIsListening(false);
        };

        mediaRecorderRef.current = recorder;
        recorder.start();
        setIsListening(true);
        setProvider("bhashini");

        // Auto-stop after 10 seconds
        setTimeout(() => {
          if (recorder.state !== "inactive") recorder.stop();
        }, 10000);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes("NotAllowed") || msg.includes("Permission")) {
          setError("Microphone access denied. Allow mic to use voice search.");
        } else {
          setError("Voice recording failed. Please try again.");
        }
      }
    } else {
      // No Bhashini key — use Web Speech Recognition directly
      const stop = fallbackToWebSpeech(
        lang,
        (t) => {
          setTranscript(t);
          setProvider("webspeech");
        },
        (e) => {
          setError(
            e === "not-allowed"
              ? "Microphone access denied. Allow mic to use voice search."
              : `Voice error: ${e}`,
          );
          setIsListening(false);
        },
        () => setIsListening(false),
      );

      if (!stop) {
        setError("Voice search not supported in this browser.");
        return;
      }
      stopFallbackRef.current = stop;
      setIsListening(true);
      setProvider("webspeech");
    }
  }, [lang]);

  const resetTranscript = useCallback(() => {
    setTranscript("");
    setProvider(null);
  }, []);

  return {
    isListening,
    transcript,
    error,
    isSupported,
    provider,
    startListening,
    stopListening,
    resetTranscript,
  };
}
