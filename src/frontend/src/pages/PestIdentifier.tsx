import { createActor } from "@/backend";
import type { PestEntry } from "@/backend";
import { Badge } from "@/components/ui/badge";
import {
  getKindwiseKey,
  identifyPestFallback,
  identifyPestKindwise,
  setKindwiseKey,
} from "@/lib/api/pest";
import type {
  PestResult as PestApiResult,
  PestIdentificationResult,
} from "@/lib/api/pest";
import { useLowcProtection } from "@/lib/hooks/useLowcProtection";
import { useAppStore } from "@/lib/store";
import {
  isSupabaseConfigured,
  supabaseSavePestDetection,
} from "@/lib/supabase";
import { useActor } from "@/lib/icp";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  AlertTriangle,
  Bug,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Eye,
  Key,
  Leaf,
  Loader2,
  RefreshCw,
  Shield,
  Sprout,
  Upload,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";

// ─── Severity helpers ─────────────────────────────────────────────────────────
const SEV_CLASS: Record<string, string> = {
  Dangerous: "severity-badge danger",
  Moderate: "severity-badge moderate",
  Mild: "severity-badge mild",
};
const SEV_BAR: Record<string, string> = {
  Dangerous: "bg-destructive",
  Moderate: "bg-secondary",
  Mild: "bg-primary",
};
const SEV_LABEL: Record<string, string> = {
  Dangerous: "⚠️ खतरनाक",
  Moderate: "🔶 मध्यम",
  Mild: "✅ हल्का",
};

// ─── Backend hook ─────────────────────────────────────────────────────────────
function useMyPestDetections() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<PestEntry[]>({
    queryKey: ["myPestDetections"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyPestDetections();
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000,
  });
}

// ─── API Key Setup Card ───────────────────────────────────────────────────────
function KindwiseKeyCard({ onSaved }: { onSaved: () => void }) {
  const [keyInput, setKeyInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(true);

  function handleSave() {
    const trimmed = keyInput.trim();
    if (!trimmed) return;
    setSaving(true);
    setKindwiseKey(trimmed);
    setTimeout(() => {
      setSaving(false);
      onSaved();
    }, 400);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border-2 border-dashed border-accent/40 bg-accent/5 overflow-hidden"
      data-ocid="pest.api_key_card"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between p-4 hover:bg-accent/5 transition-colors"
        data-ocid="pest.api_key_toggle"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center flex-shrink-0">
            <Key size={20} className="text-accent" />
          </div>
          <div className="text-left">
            <p className="font-display font-bold text-sm text-foreground">
              Crop.Health API Key (Optional)
            </p>
            <p className="text-xs text-muted-foreground">
              बिना key के भी Gemini AI काम करेगा
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp size={16} className="text-muted-foreground" />
        ) : (
          <ChevronDown size={16} className="text-muted-foreground" />
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-3">
              <p className="text-xs text-muted-foreground leading-snug">
                बेहतर पहचान के लिए Crop.Health key पाएं:{" "}
                <a
                  href="https://crop.kindwise.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-accent underline underline-offset-2"
                >
                  crop.kindwise.com
                </a>{" "}
                — नहीं है तो Gemini AI अपने आप काम करेगा।
              </p>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSave()}
                  placeholder="Key यहाँ paste करें..."
                  className="flex-1 min-h-[44px] px-4 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/40"
                  data-ocid="pest.api_key_input"
                />
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!keyInput.trim() || saving}
                  className="min-h-[44px] px-5 rounded-xl bg-accent text-accent-foreground font-display font-semibold text-sm disabled:opacity-50 transition-smooth"
                  data-ocid="pest.api_key_save_button"
                >
                  {saving ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    "Save"
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Skeleton loader ──────────────────────────────────────────────────────────
function PestSkeleton() {
  return (
    <div
      className="pest-result-card animate-pulse space-y-4"
      data-ocid="pest.loading_state"
    >
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-4 rounded bg-muted w-3/4" />
          <div className="h-3 rounded bg-muted w-1/2" />
        </div>
      </div>
      <div className="h-2.5 rounded-full bg-muted" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-24 rounded-xl bg-muted" />
        <div className="h-24 rounded-xl bg-muted" />
      </div>
    </div>
  );
}

// ─── Result Card ──────────────────────────────────────────────────────────────
function PestResultCard({
  result,
  onReset,
}: {
  result: PestIdentificationResult;
  onReset: () => void;
}) {
  const sev = result.severity;
  const isLow = sev === "Mild";

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="pest-result-card space-y-4 cascade-in"
      data-ocid="pest.result_card"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
              isLow ? "bg-primary/10" : "bg-destructive/10"
            }`}
          >
            {isLow ? (
              <CheckCircle2 size={24} className="text-primary" />
            ) : (
              <AlertTriangle size={24} className="text-destructive" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">कीड़ा / Pest</p>
            <p className="font-display font-bold text-lg text-foreground leading-tight line-clamp-2">
              {result.pestName}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onReset}
          aria-label="Close result"
          className="w-9 h-9 rounded-full bg-muted/60 flex items-center justify-center hover:bg-muted transition-colors flex-shrink-0"
          data-ocid="pest.result_close_button"
        >
          <X size={15} />
        </button>
      </div>

      {/* Confidence + Severity */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">AI निश्चितता</span>
          <span className="font-mono font-semibold text-foreground">
            {result.confidence}%
          </span>
        </div>
        <div className="h-2.5 rounded-full bg-muted overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${result.confidence}%` }}
            transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            className={`h-full rounded-full ${SEV_BAR[sev] ?? "bg-primary"}`}
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={SEV_CLASS[sev] ?? "severity-badge mild"}
            data-ocid="pest.severity_badge"
          >
            {SEV_LABEL[sev] ?? sev}
          </span>
          <Badge className="text-xs bg-muted/60 text-muted-foreground border-0 flex items-center gap-1">
            <Cpu size={10} />
            {result.source}
          </Badge>
        </div>
      </div>

      {/* Treatment & Organic cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl bg-destructive/5 border border-destructive/15 p-3 space-y-1.5">
          <div className="flex items-center gap-2">
            <Shield size={15} className="text-destructive flex-shrink-0" />
            <p className="text-xs font-display font-semibold text-foreground">
              💊 दवाई / Treatment
            </p>
          </div>
          <p className="text-xs text-muted-foreground leading-snug">
            {result.treatment}
          </p>
        </div>
        <div className="rounded-xl bg-primary/5 border border-primary/15 p-3 space-y-1.5">
          <div className="flex items-center gap-2">
            <Leaf size={15} className="text-primary flex-shrink-0" />
            <p className="text-xs font-display font-semibold text-foreground">
              🌿 जैविक उपाय / Organic
            </p>
          </div>
          <p className="text-xs text-muted-foreground leading-snug">
            {result.organicAlternative}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// ─── History list ─────────────────────────────────────────────────────────────
function PestHistoryList({ items }: { items: PestEntry[] }) {
  if (!items.length) return null;
  return (
    <div className="space-y-2" data-ocid="pest.history_list">
      <p className="text-xs font-display font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
        <Eye size={12} /> पिछली जाँच / Detection History
      </p>
      <div className="space-y-2">
        {items.map((entry, idx) => {
          const ts = Number(entry.timestamp);
          const date = new Date(
            ts > 1e12 ? ts / 1_000_000 : ts,
          ).toLocaleDateString("hi-IN", { day: "numeric", month: "short" });
          const sev = entry.severity as keyof typeof SEV_LABEL;
          return (
            <motion.div
              key={String(entry.id)}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.06 }}
              className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border"
              data-ocid={`pest.history_item.${idx + 1}`}
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Bug size={18} className="text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-display font-semibold text-foreground truncate">
                  {entry.pestName || "Unknown"}
                </p>
                <p className="text-xs text-muted-foreground">{date}</p>
              </div>
              <span
                className={`${
                  SEV_CLASS[sev] ?? "severity-badge mild"
                } flex-shrink-0 text-xs`}
              >
                {SEV_LABEL[sev] ?? sev}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Quick Tips ───────────────────────────────────────────────────────────────
const TIPS = [
  {
    icon: "🐛",
    hi: "कीड़े पहचानें",
    en: "Identify Pests",
    desc: "पत्ते के नीचे या तने पर कीड़ा दिखे तो साफ फोटो लें। AI तुरंत पहचानेगा।",
  },
  {
    icon: "💊",
    hi: "सही दवा लगाएं",
    en: "Apply Correct Medicine",
    desc: "दुकानदार की बजाय AI की सलाह से सही दवा खरीदें — पैसे और फसल दोनों बचेंगे।",
  },
  {
    icon: "🌿",
    hi: "जैविक उपाय अपनाएं",
    en: "Use Organic Solutions",
    desc: "नीम का तेल, लहसुन-मिर्च स्प्रे — खर्च कम, जमीन की सेहत बेहतर।",
  },
];

function QuickTips() {
  return (
    <div className="space-y-3" data-ocid="pest.tips_section">
      <p className="text-xs font-display font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
        <Zap size={12} /> किसान टिप्स / Farmer Tips
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {TIPS.map((tip, i) => (
          <motion.div
            key={tip.en}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="rounded-2xl bg-card border border-border p-4 space-y-2"
            data-ocid={`pest.tip_card.${i + 1}`}
          >
            <div className="text-3xl">{tip.icon}</div>
            <div>
              <p className="font-display font-bold text-sm text-foreground">
                {tip.hi}
              </p>
              <p className="text-xs text-muted-foreground font-body">
                {tip.en}
              </p>
            </div>
            <p className="text-xs text-muted-foreground leading-snug">
              {tip.desc}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function PestIdentifierPage() {
  const addToast = useAppStore((s) => s.addToast);
  const userPrincipal = useAppStore((s) => s.userPrincipal);
  const { withProtection } = useLowcProtection();

  const [hasKindwiseKey, setHasKindwiseKey] = useState(
    () => !!getKindwiseKey(),
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState("image/jpeg");
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<PestIdentificationResult | null>(null);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const { data: historyItems = [] } = useMyPestDetections();

  // ── File handling ──────────────────────────────────────────────────────────
  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) {
        addToast({
          type: "error",
          title: "गलत फाइल",
          message: "JPG/PNG फोटो चुनें।",
        });
        return;
      }
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setResult(null);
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

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function resetImage() {
    setPreviewUrl(null);
    setImageBase64(null);
    setResult(null);
    setAnalyzeError(null);
    if (fileRef.current) fileRef.current.value = "";
    if (cameraRef.current) cameraRef.current.value = "";
  }

  // ── Analyze ────────────────────────────────────────────────────────────────
  async function handleAnalyze() {
    if (!imageBase64) return;

    // LOWC: 2-second dedup window prevents double-tap from firing twice
    const allowed = await withProtection(
      "pest-identify",
      async () => true,
      2000,
    );
    if (allowed === null) return;

    setIsAnalyzing(true);
    setResult(null);
    setAnalyzeError(null);

    try {
      let pestResult: PestIdentificationResult | PestApiResult;

      if (getKindwiseKey()) {
        try {
          pestResult = await identifyPestKindwise(imageBase64, imageMimeType);
        } catch {
          pestResult = await identifyPestFallback(imageBase64, imageMimeType);
        }
      } else {
        pestResult = await identifyPestFallback(imageBase64, imageMimeType);
      }

      // Normalise to PestIdentificationResult for display
      const normalised: PestIdentificationResult =
        "treatment" in pestResult
          ? (pestResult as PestIdentificationResult)
          : {
              pestName: pestResult.pestName,
              confidence: pestResult.confidence,
              severity: (pestResult.severity.charAt(0).toUpperCase() +
                pestResult.severity.slice(
                  1,
                )) as PestIdentificationResult["severity"],
              treatment:
                pestResult.chemicalTreatment[0] ??
                pestResult.organicTreatment[0] ??
                "Consult local KVK",
              organicAlternative:
                pestResult.organicTreatment[0] ?? "Neem oil spray",
              source: pestResult.sourceApi,
              iNaturalistInfo: pestResult.iNaturalistInfo,
              error: pestResult.error,
            };

      setResult(normalised);
      addToast({
        type: "success",
        title: "कीड़ा पहचाना!",
        message: normalised.pestName,
      });
      // Shadow-write to Supabase (fire-and-forget)
      if (isSupabaseConfigured()) {
        void supabaseSavePestDetection({
          user_id: userPrincipal || "anonymous",
          pest_name: normalised.pestName,
          confidence: normalised.confidence,
          severity: normalised.severity,
          treatment: normalised.treatment,
          organic_alternative: normalised.organicAlternative,
          source: normalised.source,
        });
      }
    } catch (err) {
      const raw = err instanceof Error ? err.message : "Analysis failed";
      const msg = raw.includes("NO_GEMINI_KEY")
        ? "Gemini API key नहीं है। Settings में जाकर key डालें।"
        : raw;
      setAnalyzeError(msg);
      addToast({ type: "error", title: "पहचान नहीं हुई", message: msg });
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="p-4 lg:p-6 space-y-6 max-w-4xl"
      data-ocid="pest.page"
    >
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center flex-shrink-0 shadow-sm">
          <Bug size={26} className="text-destructive" strokeWidth={1.8} />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground leading-tight">
            कीड़ा पहचानें
          </h1>
          <p className="text-sm text-muted-foreground">
            Pest Identifier — फोटो खींचें, AI बताएगा कौन सा कीड़ा है
          </p>
        </div>
      </div>

      {/* Kindwise key setup */}
      {!hasKindwiseKey && (
        <KindwiseKeyCard onSaved={() => setHasKindwiseKey(true)} />
      )}

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* LEFT: Upload */}
        <div className="space-y-3">
          {/* Instruction banner */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/40 border border-border">
            <span className="text-2xl">📸</span>
            <div>
              <p className="text-sm font-display font-semibold text-foreground">
                कीड़े की फोटो लो
              </p>
              <p className="text-xs text-muted-foreground">
                Take a photo of the pest or damaged leaf
              </p>
            </div>
          </div>

          {/* Drop zone */}
          <button
            type="button"
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => !previewUrl && fileRef.current?.click()}
            data-ocid="pest.dropzone"
            className={`w-full relative border-2 border-dashed rounded-2xl text-center transition-smooth cursor-pointer min-h-[220px] flex flex-col items-center justify-center overflow-hidden ${
              isDragging
                ? "border-destructive bg-destructive/5"
                : "border-border hover:border-destructive/40 hover:bg-muted/20"
            }`}
            aria-label="कीड़े की फोटो अपलोड करें"
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleInputChange}
              data-ocid="pest.file_input"
            />
            <input
              ref={cameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleInputChange}
              data-ocid="pest.camera_input"
            />

            <AnimatePresence mode="wait">
              {previewUrl ? (
                <motion.div
                  key="preview"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative w-full"
                >
                  <img
                    src={previewUrl}
                    alt="कीड़े की फोटो"
                    className="w-full max-h-56 object-contain"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      resetImage();
                    }}
                    className="absolute top-2 right-2 w-9 h-9 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors shadow"
                    aria-label="Remove image"
                    data-ocid="pest.remove_image_button"
                  >
                    <X size={15} />
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="empty-drop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-8 space-y-4 flex flex-col items-center"
                >
                  <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center">
                    <Bug
                      size={44}
                      className="text-destructive"
                      strokeWidth={1.4}
                    />
                  </div>
                  <div className="space-y-1 text-center">
                    <p className="font-display font-bold text-xl text-foreground">
                      फोटो यहाँ डालें
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Drop photo here or tap to upload
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </button>

          {/* Camera / Upload buttons */}
          <div className="flex gap-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => cameraRef.current?.click()}
              data-ocid="pest.camera_button"
              className="flex-1 flex items-center justify-center gap-2 min-h-[52px] px-4 rounded-xl gradient-primary text-primary-foreground font-display font-semibold text-sm shadow-sm transition-smooth"
              aria-label="फोटो खींचें"
            >
              <Camera size={20} />
              फोटो खींचें
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => fileRef.current?.click()}
              data-ocid="pest.upload_button"
              className="flex items-center justify-center gap-2 min-h-[52px] px-4 rounded-xl border border-border bg-card text-foreground font-body text-sm hover:bg-muted/40 transition-smooth"
              aria-label="गैलरी से चुनें"
            >
              <Upload size={18} />
              <span className="hidden sm:inline">गैलरी</span>
            </motion.button>
          </div>

          {/* Analyze button */}
          <AnimatePresence>
            {previewUrl && (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleAnalyze}
                disabled={isAnalyzing || !imageBase64}
                data-ocid="pest.analyze_button"
                className="w-full flex items-center justify-center gap-2 min-h-[56px] rounded-xl bg-destructive text-destructive-foreground font-display font-bold text-lg shadow-elevated disabled:opacity-60 transition-smooth hover:bg-destructive/90"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 size={22} className="animate-spin" />
                    पहचान हो रही है...
                  </>
                ) : (
                  <>
                    <Bug size={22} />
                    कीड़ा पहचानें / Identify Pest
                  </>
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
                data-ocid="pest.error_state"
              >
                <AlertCircle
                  size={16}
                  className="text-destructive mt-0.5 flex-shrink-0"
                />
                <p className="text-xs text-destructive leading-snug flex-1">
                  {analyzeError}
                </p>
                <button
                  type="button"
                  onClick={() => setAnalyzeError(null)}
                  className="text-destructive/60 hover:text-destructive transition-colors"
                  aria-label="Dismiss"
                >
                  <X size={14} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* AI source indicator */}
          <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/30 border border-border/50">
            <Cpu size={14} className="text-muted-foreground flex-shrink-0" />
            <p className="text-xs text-muted-foreground leading-snug">
              {hasKindwiseKey
                ? "Crop.Health API + Gemini AI fallback"
                : "Gemini AI (Crop.Health key नहीं है — मुफ्त में काम करेगा)"}
            </p>
            <Sprout size={14} className="text-primary ml-auto flex-shrink-0" />
          </div>
        </div>

        {/* RIGHT: Result / empty state */}
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {isAnalyzing ? (
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <PestSkeleton />
              </motion.div>
            ) : result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <PestResultCard
                  result={result}
                  onReset={() => {
                    setResult(null);
                    resetImage();
                  }}
                />
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pest-result-card flex flex-col items-center justify-center gap-4 min-h-[300px] text-center"
                data-ocid="pest.empty_state"
              >
                <motion.div
                  animate={{ rotate: [0, 6, -6, 0] }}
                  transition={{
                    repeat: Number.POSITIVE_INFINITY,
                    duration: 5,
                    ease: "easeInOut",
                  }}
                  className="w-20 h-20 rounded-2xl bg-destructive/10 flex items-center justify-center"
                >
                  <Bug
                    size={40}
                    className="text-destructive"
                    strokeWidth={1.4}
                  />
                </motion.div>
                <div>
                  <p className="font-display font-bold text-xl text-foreground">
                    कीड़े की फोटो लें
                  </p>
                  <p className="text-sm text-muted-foreground mt-2 max-w-[220px] leading-snug">
                    पत्ते, तने या फसल पर दिखने वाले कीड़े की फोटो — AI तुरंत बताएगा
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <RefreshCw size={11} />
                  <span>मुफ्त · तुरंत · सटीक</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* History */}
          <PestHistoryList items={historyItems} />
        </div>
      </div>

      {/* Quick Tips */}
      <QuickTips />
    </motion.div>
  );
}
