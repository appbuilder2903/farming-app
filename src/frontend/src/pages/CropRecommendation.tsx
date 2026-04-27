import { createActor } from "@/backend";
import type { CropRecommendation, RecommendationRecord } from "@/backend";
import type { CachedRecommendation } from "@/lib/api/cropRecommendation";
import {
  fetchRecommendations,
  getRainfallMm,
  loadRecommendationCache,
  saveRecommendationCache,
} from "@/lib/api/cropRecommendation";
import { useAppStore } from "@/lib/store";
import type {
  CropRecommendationResult,
  RecommendFormData,
  Region,
  Season,
  SoilType,
} from "@/types/recommendation";
import { useActor } from "@/lib/icp";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Droplets,
  ExternalLink,
  Info,
  Leaf,
  Loader2,
  RefreshCw,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useState } from "react";

// ─── Backend hooks ─────────────────────────────────────────────────────────────
function useMyRecommendations() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<RecommendationRecord[]>({
    queryKey: ["myRecommendations"],
    queryFn: async () => {
      if (!actor) return [];
      const page = await actor.getMyCropRecommendations(BigInt(0), BigInt(5));
      return page.items;
    },
    enabled: !!actor && !isFetching,
    staleTime: 60_000,
  });
}

function useSaveRecommendation() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      form,
      sources,
    }: {
      form: RecommendFormData;
      sources: string[];
    }) => {
      if (!actor) return;
      await actor.createCropRecommendation({
        soilType: form.soilType,
        region: form.region,
        season: form.season,
        rainfallMm: BigInt(getRainfallMm(form.rainfall)),
        waterAvailability: form.rainfall,
        farmSize: 1,
        temperature: 25,
        budget: 0,
      });
      void sources; // passed for tracking but backend derives recommendations
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["myRecommendations"] }),
  });
}

// ─── Time helpers ──────────────────────────────────────────────────────────────
function hoursAgo(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 1000 / 60 / 60);
  if (diff < 1) return "अभी / Just now";
  if (diff === 1) return "1 घंटे पहले / 1 hour ago";
  return `${diff} घंटे पहले / ${diff} hours ago`;
}

// ─── Circular progress ─────────────────────────────────────────────────────────
function CircularScore({ score }: { score: number }) {
  const r = 22;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color =
    score >= 80
      ? "text-primary"
      : score >= 60
        ? "text-secondary-foreground"
        : "text-muted-foreground";

  return (
    <div className="relative w-14 h-14 flex-shrink-0">
      <svg
        className="w-14 h-14 -rotate-90"
        viewBox="0 0 56 56"
        aria-hidden="true"
        role="img"
        aria-label={`Suitability score: ${score}`}
      >
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          strokeWidth="4"
          className="stroke-muted"
        />
        <motion.circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          className="stroke-primary"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
        />
      </svg>
      <span
        className={`absolute inset-0 flex items-center justify-center text-xs font-display font-bold ${color}`}
      >
        {score}
      </span>
    </div>
  );
}

// ─── Skeleton cards ────────────────────────────────────────────────────────────
function RecommendationSkeleton() {
  return (
    <div className="space-y-3" data-ocid="crop_recommendation.loading_state">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="card-elevated p-4 flex gap-4 animate-pulse"
          style={{ animationDelay: `${i * 0.1}s` }}
        >
          <div className="w-14 h-14 rounded-full bg-muted flex-shrink-0" />
          <div className="flex-1 space-y-3 py-1">
            <div className="h-4 bg-muted rounded w-1/2" />
            <div className="h-3 bg-muted rounded w-3/4" />
            <div className="flex gap-2">
              <div className="h-6 bg-muted rounded-full w-20" />
              <div className="h-6 bg-muted rounded-full w-24" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Detail modal ──────────────────────────────────────────────────────────────
function CropDetailModal({
  crop,
  onClose,
}: {
  crop: CropRecommendationResult;
  onClose: () => void;
}) {
  return (
    <dialog
      open
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-foreground/20 backdrop-blur-sm w-full h-full max-w-none m-0 border-0 bg-transparent"
      onClick={onClose}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      data-ocid="crop_recommendation.dialog"
    >
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ type: "spring", damping: 30, stiffness: 400 }}
        className="w-full max-w-lg bg-card rounded-t-2xl sm:rounded-2xl shadow-2xl border border-border overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="gradient-primary p-5 flex items-center gap-3">
          <span className="text-4xl" role="img" aria-label={crop.cropName}>
            {crop.icon}
          </span>
          <div className="flex-1 min-w-0">
            <p className="font-display font-bold text-xl text-primary-foreground leading-tight">
              {crop.cropNameHindi}
            </p>
            <p className="text-sm text-primary-foreground/80">
              {crop.cropName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-primary-foreground/20 flex items-center justify-center hover:bg-primary-foreground/30 transition-colors"
            aria-label="बंद करें"
            data-ocid="crop_recommendation.close_button"
          >
            <X size={16} className="text-primary-foreground" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Score + overview */}
          <div className="flex items-center gap-4">
            <CircularScore score={crop.suitabilityScore} />
            <div>
              <p className="text-xs text-muted-foreground">उपयुक्तता स्कोर</p>
              <p className="font-display font-bold text-lg text-foreground">
                {crop.suitabilityScore}/100
              </p>
            </div>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed bg-muted/40 rounded-xl p-3">
            {crop.description}
          </p>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-primary/5 border border-primary/15 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <TrendingUp size={13} className="text-primary" />
                उत्पादन / Yield
              </div>
              <p className="text-sm font-display font-semibold text-foreground">
                {crop.yieldExpectancy}
              </p>
            </div>
            <div className="rounded-xl bg-secondary/10 border border-secondary/20 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock size={13} className="text-secondary-foreground" />
                समय / Duration
              </div>
              <p className="text-sm font-display font-semibold text-foreground">
                {crop.growthDuration}
              </p>
            </div>
            <div className="rounded-xl bg-accent/10 border border-accent/20 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Droplets size={13} className="text-accent" />
                पानी / Water
              </div>
              <p className="text-sm font-display font-semibold text-foreground">
                {crop.waterNeeds}
              </p>
            </div>
            {crop.estimatedProfit && (
              <div className="rounded-xl bg-primary/5 border border-primary/15 p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Sparkles size={13} className="text-primary" />
                  कमाई / Profit
                </div>
                <p className="text-sm font-display font-semibold text-foreground">
                  {crop.estimatedProfit}
                </p>
              </div>
            )}
          </div>

          {/* Reasons */}
          <div className="space-y-2">
            <p className="text-xs font-display font-semibold text-foreground uppercase tracking-wide flex items-center gap-1.5">
              <Info size={13} className="text-primary" /> क्यों उपयुक्त है?
            </p>
            <ul className="space-y-2">
              {crop.reasons.map((reason) => (
                <li
                  key={reason.slice(0, 30)}
                  className="flex items-start gap-2 text-sm text-muted-foreground"
                >
                  <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    ✓
                  </span>
                  <span className="leading-snug">{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>
    </dialog>
  );
}
function CropCard({
  crop,
  index,
}: {
  crop: CropRecommendationResult;
  index: number;
}) {
  const [showDetail, setShowDetail] = useState(false);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.08, duration: 0.35 }}
        className="card-elevated p-4 space-y-3"
        data-ocid={`crop_recommendation.item.${index + 1}`}
      >
        {/* Header row */}
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0 text-3xl">
            {crop.icon}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display font-bold text-lg text-foreground leading-tight">
              {crop.cropNameHindi}
            </p>
            <p className="text-xs text-muted-foreground">{crop.cropName}</p>
          </div>
          <CircularScore score={crop.suitabilityScore} />
        </div>

        {/* Quick stats */}
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="flex items-center gap-1 bg-muted/60 rounded-full px-2.5 py-1 text-muted-foreground">
            <TrendingUp size={11} className="text-primary" />
            {crop.yieldExpectancy}
          </span>
          <span className="flex items-center gap-1 bg-muted/60 rounded-full px-2.5 py-1 text-muted-foreground">
            <Clock size={11} />
            {crop.growthDuration}
          </span>
          <span className="flex items-center gap-1 bg-muted/60 rounded-full px-2.5 py-1 text-muted-foreground">
            <Droplets size={11} className="text-accent" />
            {crop.waterNeeds} water
          </span>
        </div>

        {/* Top reason */}
        {crop.reasons[0] && (
          <p className="text-xs text-muted-foreground bg-muted/30 rounded-lg px-3 py-2 leading-snug">
            ✓ {crop.reasons[0]}
          </p>
        )}

        {/* Profit + Details button */}
        <div className="flex items-center justify-between gap-2 pt-1">
          {crop.estimatedProfit && (
            <span className="text-xs font-display font-semibold text-primary bg-primary/10 rounded-full px-3 py-1">
              {crop.estimatedProfit}
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowDetail(true)}
            className="ml-auto flex items-center gap-1.5 text-xs font-semibold text-primary bg-primary/10 hover:bg-primary/20 transition-smooth rounded-full px-3 py-1.5 min-h-[36px]"
            data-ocid={`crop_recommendation.view_details_button.${index + 1}`}
          >
            <ExternalLink size={12} />
            विवरण देखें / View Details
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {showDetail && (
          <CropDetailModal crop={crop} onClose={() => setShowDetail(false)} />
        )}
      </AnimatePresence>
    </>
  );
}

// ─── History item ─────────────────────────────────────────────────────────────
function HistoryItem({
  rec,
  index,
}: {
  rec: RecommendationRecord;
  index: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const ts = Number(rec.createdAt);
  const date = new Date(ts > 1e12 ? ts : ts * 1000).toLocaleDateString(
    "hi-IN",
    { day: "numeric", month: "short", year: "numeric" },
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06 }}
      className="rounded-xl border border-border bg-card overflow-hidden"
      data-ocid={`crop_recommendation.history.${index + 1}`}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/30 transition-smooth min-h-[52px]"
        aria-expanded={expanded}
      >
        <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
          <Leaf size={16} className="text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-display font-semibold text-foreground truncate">
            {rec.season} · {rec.soilType} soil
          </p>
          <p className="text-xs text-muted-foreground">{date}</p>
        </div>
        {expanded ? (
          <ChevronUp
            size={16}
            className="text-muted-foreground flex-shrink-0"
          />
        ) : (
          <ChevronDown
            size={16}
            className="text-muted-foreground flex-shrink-0"
          />
        )}
      </button>

      <AnimatePresence>
        {expanded && rec.recommendations.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="border-t border-border"
          >
            <div className="p-3 space-y-2">
              {rec.recommendations.slice(0, 3).map((r) => (
                <div
                  key={r.cropName}
                  className="flex items-center gap-2 text-sm"
                >
                  <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0">
                    ✓
                  </span>
                  <span className="font-medium text-foreground">
                    {r.cropName}
                  </span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {Math.round(r.successRate * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Form component ───────────────────────────────────────────────────────────
const SOIL_OPTIONS: { value: SoilType; label: string }[] = [
  { value: "Clay", label: "चिकनी मिट्टी / Clay" },
  { value: "Sandy", label: "रेतीली मिट्टी / Sandy" },
  { value: "Loamy", label: "दोमट मिट्टी / Loamy" },
  { value: "Black", label: "काली मिट्टी / Black" },
  { value: "Red", label: "लाल मिट्टी / Red" },
  { value: "Alluvial", label: "जलोढ़ मिट्टी / Alluvial" },
];

const RAINFALL_OPTIONS = [
  { value: "low" as const, label: "कम (<500mm) / Low" },
  { value: "medium" as const, label: "मध्यम (500-1000mm) / Medium" },
  { value: "high" as const, label: "अधिक (>1000mm) / High" },
];

const REGION_OPTIONS: { value: Region; label: string }[] = [
  { value: "North India", label: "उत्तर भारत / North India" },
  { value: "South India", label: "दक्षिण भारत / South India" },
  { value: "East India", label: "पूर्व भारत / East India" },
  { value: "West India", label: "पश्चिम भारत / West India" },
  { value: "Central India", label: "मध्य भारत / Central India" },
  { value: "Northeast India", label: "पूर्वोत्तर / Northeast India" },
];

const SEASON_OPTIONS: { value: Season; label: string }[] = [
  { value: "Kharif", label: "खरीफ (जून-नवंबर) / Kharif" },
  { value: "Rabi", label: "रबी (अक्टूबर-मार्च) / Rabi" },
  { value: "Zaid", label: "जायद (मार्च-जून) / Zaid" },
  { value: "Perennial", label: "बारहमासी / Perennial" },
];

// ─── Main page ─────────────────────────────────────────────────────────────────
export default function CropRecommendationPage() {
  const addToast = useAppStore((s) => s.addToast);

  const [form, setForm] = useState<RecommendFormData>({
    soilType: "Loamy",
    rainfall: "medium",
    region: "North India",
    season: "Kharif",
    currentCrop: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<CropRecommendationResult[]>([]);
  const [sources, setSources] = useState<string[]>([]);
  const [hasResults, setHasResults] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cache state
  const [cachedData, setCachedData] = useState<CachedRecommendation | null>(
    null,
  );

  // Load cache on mount
  useEffect(() => {
    const cached = loadRecommendationCache();
    if (cached) {
      setCachedData(cached);
      setResults(cached.results);
      setSources(cached.sources);
      setForm(cached.formData);
      setHasResults(true);
    }
  }, []);

  const { data: history = [] } = useMyRecommendations();
  const saveRec = useSaveRecommendation();

  const cacheAge = useMemo(() => {
    if (!cachedData) return null;
    return hoursAgo(cachedData.timestamp);
  }, [cachedData]);

  const handleFieldChange = useCallback(
    <K extends keyof RecommendFormData>(key: K, val: RecommendFormData[K]) => {
      setForm((prev) => ({ ...prev, [key]: val }));
    },
    [],
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setHasResults(false);

    try {
      const { results: newResults, sources: newSources } =
        await fetchRecommendations(form);

      setResults(newResults);
      setSources(newSources);
      setHasResults(true);

      const cacheEntry: CachedRecommendation = {
        results: newResults,
        formData: form,
        sources: newSources,
        timestamp: Date.now(),
      };
      saveRecommendationCache(cacheEntry);
      setCachedData(cacheEntry);

      // Save to backend (fire-and-forget)
      saveRec.mutate({ form, sources: newSources });

      addToast({
        type: "success",
        title: "सलाह मिली!",
        message: `${newResults.length} फसलें सुझाई गई हैं`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error";
      setError(msg);
      addToast({ type: "error", title: "सलाह नहीं मिली", message: msg });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="p-4 lg:p-6 space-y-6 max-w-4xl"
      data-ocid="crop_recommendation.page"
    >
      {/* Page header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center flex-shrink-0 shadow-md">
          <span className="text-2xl" role="img" aria-label="plant">
            🌱
          </span>
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground leading-tight">
            फसल सलाह
          </h1>
          <p className="text-sm text-muted-foreground">
            Crop Recommendation — AI-powered, offline-ready
          </p>
        </div>
        {cacheAge && (
          <div className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/40 rounded-lg px-2.5 py-1.5">
            <Clock size={11} />
            <span>{cacheAge}</span>
          </div>
        )}
      </div>

      {/* Form + Results grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 space-y-4"
          data-ocid="crop_recommendation.form"
        >
          <div className="card-elevated p-4 space-y-4">
            <p className="text-xs font-display font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
              <Leaf size={12} className="text-primary" /> अपनी जमीन बताएं / Tell
              About Your Land
            </p>

            {/* Soil Type */}
            <div className="space-y-1.5">
              <label
                htmlFor="soil-select"
                className="text-sm font-medium text-foreground"
              >
                🪨 मिट्टी का प्रकार / Soil Type
              </label>
              <select
                id="soil-select"
                value={form.soilType}
                onChange={(e) =>
                  handleFieldChange("soilType", e.target.value as SoilType)
                }
                className="w-full min-h-[48px] px-4 rounded-xl border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-smooth"
                data-ocid="crop_recommendation.soil_select"
              >
                {SOIL_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Rainfall */}
            <div className="space-y-1.5">
              <label
                htmlFor="rainfall-select"
                className="text-sm font-medium text-foreground"
              >
                🌧️ बारिश / Rainfall
              </label>
              <select
                id="rainfall-select"
                value={form.rainfall}
                onChange={(e) =>
                  handleFieldChange(
                    "rainfall",
                    e.target.value as RecommendFormData["rainfall"],
                  )
                }
                className="w-full min-h-[48px] px-4 rounded-xl border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-smooth"
                data-ocid="crop_recommendation.rainfall_select"
              >
                {RAINFALL_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Region */}
            <div className="space-y-1.5">
              <label
                htmlFor="region-select"
                className="text-sm font-medium text-foreground"
              >
                🗺️ क्षेत्र / Region
              </label>
              <select
                id="region-select"
                value={form.region}
                onChange={(e) =>
                  handleFieldChange("region", e.target.value as Region)
                }
                className="w-full min-h-[48px] px-4 rounded-xl border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-smooth"
                data-ocid="crop_recommendation.region_select"
              >
                {REGION_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Season */}
            <div className="space-y-1.5">
              <label
                htmlFor="season-select"
                className="text-sm font-medium text-foreground"
              >
                🌤️ मौसम / Season
              </label>
              <select
                id="season-select"
                value={form.season}
                onChange={(e) =>
                  handleFieldChange("season", e.target.value as Season)
                }
                className="w-full min-h-[48px] px-4 rounded-xl border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-smooth"
                data-ocid="crop_recommendation.season_select"
              >
                {SEASON_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Current crop (optional) */}
            <div className="space-y-1.5">
              <label
                htmlFor="current-crop"
                className="text-sm font-medium text-foreground"
              >
                🌿 वर्तमान फसल / Current Crop{" "}
                <span className="text-muted-foreground text-xs">
                  (optional)
                </span>
              </label>
              <input
                id="current-crop"
                type="text"
                value={form.currentCrop}
                onChange={(e) =>
                  handleFieldChange("currentCrop", e.target.value)
                }
                placeholder="e.g. Wheat, गेहूं"
                className="w-full min-h-[48px] px-4 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-smooth"
                data-ocid="crop_recommendation.current_crop_input"
              />
            </div>

            {/* Submit */}
            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.97 }}
              className="w-full min-h-[52px] rounded-xl gradient-primary text-primary-foreground font-display font-bold text-base shadow-md disabled:opacity-60 transition-smooth flex items-center justify-center gap-2"
              data-ocid="crop_recommendation.submit_button"
            >
              {isLoading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  सोच रहा हूँ...
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  सलाह पाएं / Get Advice
                </>
              )}
            </motion.button>
          </div>

          {/* Sources badge */}
          {sources.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {sources.map((s) => (
                <span
                  key={s}
                  className="text-xs bg-muted text-muted-foreground rounded-full px-2.5 py-1 flex items-center gap-1"
                >
                  <RefreshCw size={9} />
                  {s}
                </span>
              ))}
            </div>
          )}
        </form>

        {/* Results */}
        <div className="lg:col-span-3 space-y-4">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <RecommendationSkeleton />
              </motion.div>
            ) : error ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="card-elevated p-6 flex flex-col items-center gap-3 text-center"
                data-ocid="crop_recommendation.error_state"
              >
                <AlertCircle size={36} className="text-destructive" />
                <div>
                  <p className="font-display font-bold text-foreground">
                    सलाह नहीं मिली
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">{error}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  className="text-xs text-primary underline underline-offset-2"
                  data-ocid="crop_recommendation.retry_button"
                >
                  फिर कोशिश करें / Retry
                </button>
              </motion.div>
            ) : hasResults && results.length > 0 ? (
              <motion.div
                key="results"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
                data-ocid="crop_recommendation.results_list"
              >
                <p className="text-xs font-display font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                  <Sparkles size={12} className="text-primary" />
                  {results.length} फसलें सुझाई गई / Recommended Crops
                </p>
                {results.map((crop, i) => (
                  <CropCard key={crop.cropName} crop={crop} index={i} />
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="card-elevated p-10 flex flex-col items-center justify-center gap-4 text-center min-h-[300px]"
                data-ocid="crop_recommendation.empty_state"
              >
                <motion.div
                  animate={{ rotate: [0, 8, -8, 0] }}
                  transition={{
                    repeat: Number.POSITIVE_INFINITY,
                    duration: 5,
                    ease: "easeInOut",
                  }}
                  className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center text-4xl"
                >
                  🌱
                </motion.div>
                <div>
                  <p className="font-display font-bold text-xl text-foreground">
                    अपनी जमीन बताएं
                  </p>
                  <p className="text-sm text-muted-foreground mt-2 max-w-[240px] leading-snug">
                    मिट्टी, बारिश, क्षेत्र और मौसम भरें — AI सही फसल सुझाएगा
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <RefreshCw size={11} />
                  <span>मुफ्त · तुरंत · ऑफलाइन</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* History section */}
      {history.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-3"
          data-ocid="crop_recommendation.history_section"
        >
          <p className="text-xs font-display font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
            <BookOpen size={12} /> पिछली सलाह / Past Recommendations
          </p>
          <div className="space-y-2">
            {history.map((rec, i) => (
              <HistoryItem key={rec.id} rec={rec} index={i} />
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
