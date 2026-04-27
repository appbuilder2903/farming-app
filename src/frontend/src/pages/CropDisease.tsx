import { createActor } from "@/backend";
import type { DetectionEntry } from "@/backend";
import { ApiSource, DetectionType } from "@/backend";
import { Badge } from "@/components/ui/badge";
import {
  type AnalysisSource,
  analyzeCropImageWithFallback,
  getGeminiKey,
  getOpenAIKey,
  setGeminiKey,
  setOpenAIKey,
} from "@/lib/api/gemini";
import type { CropDiagnosis } from "@/lib/backend";
import { useLowcProtection } from "@/lib/hooks/useLowcProtection";
import { useVoiceSearch } from "@/lib/hooks/useVoiceSearch";
import { t } from "@/lib/i18n";
import { generateNonce, getNowTimestamp } from "@/lib/lowcProtection";
import { useAppStore } from "@/lib/store";
import { isSupabaseConfigured, supabaseSaveDetection } from "@/lib/supabase";
import { useActor } from "@/lib/icp";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Bot,
  Eye,
  Loader2,
  MicOff,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

// ─── TTS helper ───────────────────────────────────────────────────────────────

function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "hi-IN";
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

// ─── Severity config ──────────────────────────────────────────────────────────

const SEVERITY_EMOJI: Record<string, string> = {
  low: "✅",
  medium: "⚠️",
  high: "🚨",
  critical: "🚨",
};

const SEVERITY_LABEL: Record<string, string> = {
  low: "हल्की बीमारी",
  medium: "मध्यम",
  high: "गंभीर",
  critical: "अत्यंत गंभीर",
};

const SEVERITY_BG: Record<string, string> = {
  low: "bg-green-500/10 border-green-500/30",
  medium: "bg-yellow-500/10 border-yellow-500/30",
  high: "bg-red-500/10 border-red-500/30",
  critical: "bg-red-600/15 border-red-600/40",
};

// ─── Backend hooks ─────────────────────────────────────────────────────────────

function useMyDetections() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<DetectionEntry[]>({
    queryKey: ["myDetections"],
    queryFn: async () => {
      if (!actor) return [];
      const page = await actor.getMyDetections(BigInt(0), BigInt(5));
      return page.items;
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000,
  });
}

function useSaveDetection() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      diagnosis,
      cropType,
    }: {
      diagnosis: CropDiagnosis;
      cropType: string;
    }) => {
      if (!actor) return;
      await actor.addDetection(
        {
          diseaseName: diagnosis.diseaseName,
          confidence: diagnosis.confidence,
          aiResult: diagnosis.aiResult,
          treatmentNotes: diagnosis.treatmentNotes,
          medicineRecommendation: diagnosis.medicineRecommendation,
          fertilizerRecommendation: diagnosis.fertilizerRecommendation,
          cropName: cropType,
          imageUrl: "",
          source: ApiSource.gemini,
          detectionType: DetectionType.disease,
        },
        generateNonce(),
        BigInt(getNowTimestamp()),
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["myDetections"] }),
  });
}

async function askGeminiText(query: string): Promise<string> {
  const apiKey = getGeminiKey();
  if (!apiKey) throw new Error("NO_KEY");
  const body = {
    contents: [
      {
        parts: [
          {
            text: `You are an expert agricultural advisor. A farmer asked: "${query}". Answer in simple Hindi/English mix. Focus on disease name, cause, and treatment. Keep it brief (3-5 sentences).`,
          },
        ],
      },
    ],
    generationConfig: { temperature: 0.3, maxOutputTokens: 512 },
  };
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    },
  );
  if (!res.ok) throw new Error(`API error ${res.status}`);
  const json = await res.json();
  return (json?.candidates?.[0]?.content?.parts?.[0]?.text ?? "") as string;
}

// ─── Result Card ──────────────────────────────────────────────────────────────

function DiagnosisResultCard({
  result,
  source,
  onReset,
}: {
  result: CropDiagnosis;
  source: AnalysisSource;
  onReset: () => void;
}) {
  const sev = result.severity ?? "low";
  const isHealthy = result.diseaseName.toLowerCase().includes("healthy");

  // Auto-read aloud
  useEffect(() => {
    const text = `${isHealthy ? "फसल स्वस्थ है।" : `फसल में ${result.diseaseName} बीमारी है।`} ${result.treatmentNotes ? `उपचार: ${result.treatmentNotes.slice(0, 120)}` : ""}`;
    speak(text);
  }, [result, isHealthy]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border-2 p-5 space-y-4 ${SEVERITY_BG[sev] ?? SEVERITY_BG.low}`}
      data-ocid="crop_disease.result_card"
    >
      {/* Severity emoji + name */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onReset}
          className="ml-auto w-10 h-10 rounded-full bg-muted/60 flex items-center justify-center"
          data-ocid="crop_disease.result_close_button"
          aria-label="बंद करें"
        >
          <X size={16} />
        </button>
      </div>

      <div className="text-center space-y-2">
        <span className="text-7xl">{SEVERITY_EMOJI[sev] ?? "⚠️"}</span>
        <p className="text-2xl font-bold text-foreground">
          {result.diseaseName}
        </p>
        <Badge className="text-sm px-3 py-1">
          {SEVERITY_LABEL[sev] ?? sev}
        </Badge>
        <p className="text-xs text-muted-foreground">
          {source === "gemini" ? (
            <>
              <Sparkles size={11} className="inline mr-1" />
              Gemini 2.5 Flash
            </>
          ) : (
            <>
              <Bot size={11} className="inline mr-1" />
              GPT-4o Vision
            </>
          )}{" "}
          · AI निश्चितता: <strong>{result.confidence}%</strong>
        </p>
      </div>

      {result.aiResult && (
        <p className="text-sm text-foreground leading-relaxed bg-card rounded-xl p-3 border border-border">
          {result.aiResult}
        </p>
      )}

      {/* Treatment bullets */}
      {(result.medicineRecommendation ||
        result.fertilizerRecommendation ||
        result.treatmentNotes) && (
        <div className="space-y-2">
          <p className="text-base font-bold text-foreground">उपचार:</p>
          {result.medicineRecommendation && (
            <div className="flex items-start gap-3 bg-card rounded-xl p-3 border border-border">
              <span className="text-2xl">💊</span>
              <p className="text-sm text-foreground">
                {result.medicineRecommendation}
              </p>
            </div>
          )}
          {result.fertilizerRecommendation && (
            <div className="flex items-start gap-3 bg-card rounded-xl p-3 border border-border">
              <span className="text-2xl">🌱</span>
              <p className="text-sm text-foreground">
                {result.fertilizerRecommendation}
              </p>
            </div>
          )}
          {result.treatmentNotes && (
            <div className="flex items-start gap-3 bg-card rounded-xl p-3 border border-border">
              <span className="text-2xl">💧</span>
              <p className="text-sm text-foreground">{result.treatmentNotes}</p>
            </div>
          )}
        </div>
      )}

      {/* Read aloud button */}
      <button
        type="button"
        onClick={() => {
          const text = `${result.diseaseName}। ${result.medicineRecommendation ?? ""} ${result.fertilizerRecommendation ?? ""}`;
          speak(text);
        }}
        className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-bold text-lg flex items-center justify-center gap-2"
        data-ocid="crop_disease.read_aloud_button"
      >
        🔊 फिर सुनें
      </button>
    </motion.div>
  );
}

// ─── Recent detections list ───────────────────────────────────────────────────

function RecentDetections({ items }: { items: DetectionEntry[] }) {
  if (!items.length) return null;
  return (
    <div className="space-y-2" data-ocid="crop_disease.recent_list">
      <p className="text-sm font-bold text-foreground flex items-center gap-1.5">
        <Eye size={14} /> पिछली जांच
      </p>
      {items.map((entry, idx) => {
        const ts = Number(entry.timestamp);
        const date = new Date(ts > 1e12 ? ts : ts * 1000).toLocaleDateString(
          "hi-IN",
          { day: "numeric", month: "short" },
        );
        return (
          <div
            key={String(entry.id)}
            data-ocid={`crop_disease.recent_item.${idx + 1}`}
            className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border"
          >
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 text-xl">
              🌿
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-foreground truncate">
                {entry.diseaseName || "Unknown"}
              </p>
              <p className="text-xs text-muted-foreground">
                {entry.cropName} · {date}
              </p>
            </div>
            <Badge className="text-xs">{entry.confidence}%</Badge>
          </div>
        );
      })}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CropDiseasePage() {
  const lang = useAppStore((s) => s.lang);
  const addToast = useAppStore((s) => s.addToast);
  const userPrincipal = useAppStore((s) => s.userPrincipal);
  const { withProtection } = useLowcProtection();

  const [hasKey, setHasKey] = useState(
    () => !!(getGeminiKey() || getOpenAIKey()),
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>("image/jpeg");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [diagnosis, setDiagnosis] = useState<CropDiagnosis | null>(null);
  const [diagnosisSource, setDiagnosisSource] =
    useState<AnalysisSource>("gemini");
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [voiceResponse, setVoiceResponse] = useState("");
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [keyInput, setKeyInput] = useState("");

  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const voice = useVoiceSearch();
  const { data: recentItems = [] } = useMyDetections();
  const saveDetection = useSaveDetection();

  // Voice → ask Gemini text
  useEffect(() => {
    if (voice.transcript && !voice.isListening) {
      const q = voice.transcript;
      setVoiceLoading(true);
      setVoiceResponse("");
      askGeminiText(q)
        .then((ans) => {
          setVoiceResponse(ans);
          speak(ans);
        })
        .catch(() => {
          const fallback = "माफ करें, जवाब नहीं मिला। फिर कोशिश करें।";
          setVoiceResponse(fallback);
          speak(fallback);
        })
        .finally(() => setVoiceLoading(false));
    }
  }, [voice.transcript, voice.isListening]);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) {
        addToast({
          type: "error",
          title: "गलत फाइल",
          message: "JPG या PNG फोटो चुनें।",
        });
        return;
      }
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setDiagnosis(null);
      setAnalyzeError(null);
      setImageMimeType(file.type);
      const reader = new FileReader();
      reader.onload = (ev) => {
        const data = ev.target?.result as string;
        setImageBase64(data.split(",")[1] ?? data);
      };
      reader.readAsDataURL(file);
    },
    [addToast],
  );

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function resetImage() {
    setPreviewUrl(null);
    setImageBase64(null);
    setDiagnosis(null);
    setAnalyzeError(null);
    if (fileRef.current) fileRef.current.value = "";
    if (cameraRef.current) cameraRef.current.value = "";
  }

  async function handleAnalyze() {
    if (!imageBase64) return;

    // LOWC: 2-second dedup window prevents duplicate analysis on double-tap
    const allowed = await withProtection(
      "crop-analyze",
      async () => true,
      2000,
    );
    if (allowed === null) return;

    if (!hasKey) {
      addToast({
        type: "warning",
        title: "API Key नहीं है",
        message: "पहले AI key डालें।",
      });
      return;
    }
    setIsAnalyzing(true);
    setDiagnosis(null);
    setAnalyzeError(null);
    speak("जाँच हो रही है... थोड़ा इंतज़ार करें।");
    try {
      const result = await analyzeCropImageWithFallback(
        imageBase64,
        imageMimeType,
      );
      setDiagnosis(result);
      setDiagnosisSource(result.source);
      addToast({
        type: "success",
        title: "रोग मिला!",
        message: result.diseaseName,
      });
      saveDetection.mutate({ diagnosis: result, cropType: "Unknown" });
      // Shadow-write to Supabase (fire-and-forget)
      if (isSupabaseConfigured()) {
        void supabaseSaveDetection({
          user_id: userPrincipal || "anonymous",
          crop_type: "Unknown",
          disease_name: result.diseaseName,
          confidence: result.confidence,
          severity: result.severity ?? "low",
          ai_result: result.aiResult ?? "",
          treatment_notes: result.treatmentNotes ?? "",
          medicine_recommendation: result.medicineRecommendation ?? "",
          fertilizer_recommendation: result.fertilizerRecommendation ?? "",
          source: result.source,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Analysis failed";
      setAnalyzeError(msg);
      speak("जाँच नहीं हो पाई। फिर कोशिश करें।");
      addToast({ type: "error", title: "जाँच नहीं हुई", message: msg });
    } finally {
      setIsAnalyzing(false);
    }
  }

  function saveKey() {
    const k = keyInput.trim();
    if (!k) return;
    if (k.startsWith("sk-")) setOpenAIKey(k);
    else setGeminiKey(k);
    setHasKey(true);
    setKeyInput("");
    addToast({ type: "success", title: "Key सेव हुई!" });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 space-y-5 pb-10 max-w-xl mx-auto"
      data-ocid="crop_disease.page"
    >
      {/* Title */}
      <div className="flex items-center gap-3">
        <span className="text-5xl">🌿</span>
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground leading-tight">
            {t("checkMyCrop", lang)}
          </h1>
          <p className="text-sm text-muted-foreground">
            फोटो खींचें — AI तुरंत रोग बताएगा
          </p>
        </div>
      </div>

      {/* API key setup — only show if no key */}
      {!hasKey && (
        <div
          className="rounded-2xl border-2 border-dashed border-primary/50 bg-primary/5 p-5 space-y-3"
          data-ocid="crop_disease.api_key_card"
        >
          <p className="font-bold text-foreground text-base">🔑 AI Key चाहिए</p>
          <p className="text-sm text-muted-foreground">
            मुफ्त Gemini key:{" "}
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="text-primary underline"
            >
              aistudio.google.com
            </a>
          </p>
          <input
            type="password"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && saveKey()}
            placeholder="AIza... या sk-..."
            data-ocid="crop_disease.gemini_key_input"
            className="w-full h-12 px-4 rounded-xl border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
          <button
            type="button"
            onClick={saveKey}
            disabled={!keyInput.trim()}
            data-ocid="crop_disease.api_key_save_button"
            className="w-full h-14 rounded-2xl bg-primary text-primary-foreground font-bold text-lg disabled:opacity-50"
          >
            ✅ Key Save करें
          </button>
        </div>
      )}

      {/* Hidden file inputs */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleInputChange}
        data-ocid="crop_disease.file_input"
      />
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleInputChange}
        data-ocid="crop_disease.camera_input"
      />

      {/* Preview or placeholder */}
      {previewUrl ? (
        <div className="relative rounded-2xl overflow-hidden border-2 border-primary/40">
          <img
            src={previewUrl}
            alt="फसल"
            className="w-full max-h-64 object-contain bg-muted"
          />
          <button
            type="button"
            onClick={resetImage}
            className="absolute top-2 right-2 w-9 h-9 rounded-full bg-background/80 flex items-center justify-center shadow"
            data-ocid="crop_disease.remove_image_button"
            aria-label="हटाएं"
          >
            <X size={16} />
          </button>
        </div>
      ) : null}

      {/* PHOTO BUTTON — giant */}
      <button
        type="button"
        onClick={() => cameraRef.current?.click()}
        data-ocid="crop_disease.camera_button"
        className="w-full py-8 rounded-2xl bg-green-500 dark:bg-green-600 text-white font-bold text-2xl flex items-center justify-center gap-3 shadow-lg active:scale-95 transition-all"
        aria-label="फोटो खींचें"
      >
        <span className="text-4xl">📷</span>
        फोटो खींचें
      </button>

      {/* Gallery upload */}
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        data-ocid="crop_disease.upload_button"
        className="w-full py-5 rounded-2xl border-2 border-dashed border-border bg-card text-foreground font-bold text-lg flex items-center justify-center gap-2 active:scale-95 transition-all"
        aria-label="गैलरी से चुनें"
      >
        📁 गैलरी से चुनें
      </button>

      {/* Analyze button — shown after photo selected */}
      <AnimatePresence>
        {previewUrl && !diagnosis && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onClick={handleAnalyze}
            disabled={isAnalyzing || !imageBase64}
            data-ocid="crop_disease.analyze_button"
            className="w-full py-7 rounded-2xl bg-primary text-primary-foreground font-bold text-2xl flex items-center justify-center gap-3 shadow-lg disabled:opacity-60 transition-all"
          >
            {isAnalyzing ? (
              <>
                <Loader2 size={28} className="animate-spin" />
                जाँच हो रही है...
              </>
            ) : (
              <>🔍 रोग पहचानें</>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Error */}
      <AnimatePresence>
        {analyzeError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-start gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20"
            data-ocid="crop_disease.error_state"
          >
            <AlertCircle
              size={16}
              className="text-destructive mt-0.5 flex-shrink-0"
            />
            <p className="text-sm text-destructive">{analyzeError}</p>
            <button
              type="button"
              onClick={() => setAnalyzeError(null)}
              className="ml-auto"
              aria-label="Dismiss"
            >
              <X size={14} className="text-destructive/60" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Diagnosis result */}
      <AnimatePresence>
        {diagnosis && (
          <DiagnosisResultCard
            result={diagnosis}
            source={diagnosisSource}
            onReset={() => {
              setDiagnosis(null);
              resetImage();
            }}
          />
        )}
      </AnimatePresence>

      {/* VOICE BUTTON */}
      <button
        type="button"
        onClick={voice.isListening ? voice.stopListening : voice.startListening}
        data-ocid="crop_disease.voice_button"
        className={`w-full py-6 rounded-2xl font-bold text-xl text-white flex items-center justify-center gap-3 shadow-lg active:scale-95 transition-all ${
          voice.isListening
            ? "bg-destructive animate-pulse"
            : "bg-orange-500 dark:bg-orange-600"
        }`}
        aria-label={voice.isListening ? "रुकें" : "बोलकर बताएं"}
      >
        <span className="text-3xl">{voice.isListening ? "🛑" : "🎤"}</span>
        {voice.isListening ? "सुन रहा है..." : "🎤 बोलकर बताएं"}
      </button>

      {voice.isListening && (
        <div
          className="flex items-center gap-2 justify-center"
          data-ocid="crop_disease.listening_indicator"
        >
          {[1, 2, 3, 4].map((b) => (
            <motion.span
              key={b}
              animate={{ scaleY: [0.5, 1.5, 0.5] }}
              transition={{
                repeat: Number.POSITIVE_INFINITY,
                duration: 0.8,
                delay: b * 0.15,
              }}
              className="w-2 h-5 rounded-full bg-primary inline-block origin-center"
            />
          ))}
          <span className="text-sm text-muted-foreground">बोलकर बताएं...</span>
        </div>
      )}

      {voice.error && (
        <p className="text-sm text-destructive text-center">{voice.error}</p>
      )}

      {/* Voice AI response */}
      <AnimatePresence>
        {(voiceResponse || voiceLoading) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl bg-card border border-border p-4 space-y-2"
            data-ocid="crop_disease.voice_chat_panel"
          >
            {voiceLoading ? (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 size={16} className="animate-spin" />
                <span className="text-sm">सोच रहा हूँ...</span>
              </div>
            ) : (
              <>
                <p className="text-sm text-foreground leading-relaxed">
                  {voiceResponse}
                </p>
                <button
                  type="button"
                  onClick={() => speak(voiceResponse)}
                  className="text-sm text-primary font-semibold flex items-center gap-1"
                >
                  🔊 फिर सुनें
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voice not supported */}
      {!voice.isSupported && (
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <MicOff size={14} />
          <span>Voice search इस ब्राउज़र में नहीं चलता</span>
        </div>
      )}

      {/* Recent detections */}
      <RecentDetections items={recentItems} />
    </motion.div>
  );
}
