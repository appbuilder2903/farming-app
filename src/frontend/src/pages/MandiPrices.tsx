import { UpdatedBadge } from "@/components/UpdatedBadge";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchMandiPrices } from "@/lib/api/mandi";
import { useMandiPrices } from "@/lib/hooks/useMandiPrices";
import { useVoiceSearch } from "@/lib/hooks/useVoiceSearch";
import { useAppStore } from "@/lib/store";
import { isSupabaseConfigured, supabaseSaveMandiPrice } from "@/lib/supabase";
import { AlertTriangle, ArrowRight, MicOff, RefreshCw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// ─── TTS helper ───────────────────────────────────────────────────────────────

function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "hi-IN";
  u.rate = 0.85;
  window.speechSynthesis.speak(u);
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface TrendPoint {
  day: string;
  price: number;
}

// ─── Crop filter config ───────────────────────────────────────────────────────

const CROP_FILTERS = [
  { label: "All", labelHi: "सभी", emoji: "🌾", value: "" },
  { label: "Rice", labelHi: "धान", emoji: "🍚", value: "Rice" },
  { label: "Wheat", labelHi: "गेहूं", emoji: "🌾", value: "Wheat" },
  { label: "Potato", labelHi: "आलू", emoji: "🥔", value: "Potato" },
  { label: "Onion", labelHi: "प्याज", emoji: "🧅", value: "Onion" },
  { label: "Tomato", labelHi: "टमाटर", emoji: "🍅", value: "Tomato" },
  { label: "Cotton", labelHi: "कपास", emoji: "🌸", value: "Cotton" },
  { label: "Sugarcane", labelHi: "गन्ना", emoji: "🎋", value: "Sugarcane" },
];

const COMMODITY_EMOJIS: Record<string, string> = {
  rice: "🍚",
  wheat: "🌾",
  potato: "🥔",
  onion: "🧅",
  tomato: "🍅",
  cotton: "🌸",
  sugarcane: "🎋",
  maize: "🌽",
  chilli: "🌶️",
  garlic: "🧄",
  banana: "🍌",
  mango: "🥭",
  orange: "🍊",
  apple: "🍎",
  soyabean: "🫘",
  mustard: "🟡",
  groundnut: "🥜",
  turmeric: "🟠",
  ginger: "🫚",
  cauliflower: "🥦",
  cabbage: "🥬",
  brinjal: "🍆",
  pea: "🫛",
  lemon: "🍋",
  default: "🌱",
};

function getCropEmoji(commodity: string): string {
  const key = commodity.toLowerCase();
  for (const [k, v] of Object.entries(COMMODITY_EMOJIS)) {
    if (key.includes(k)) return v;
  }
  return COMMODITY_EMOJIS.default;
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function PriceCardSkeleton() {
  return (
    <div className="bg-card rounded-2xl p-4 shadow-sm border border-border space-y-3">
      <div className="flex items-center gap-2">
        <Skeleton className="w-14 h-14 rounded-xl" />
        <div className="flex-1 space-y-1.5">
          <Skeleton className="h-5 w-24 rounded" />
          <Skeleton className="h-4 w-32 rounded" />
        </div>
      </div>
      <Skeleton className="h-10 w-24 rounded" />
    </div>
  );
}

// ─── Trend chart ──────────────────────────────────────────────────────────────

function TrendChart({
  data,
  commodity,
  loading,
}: { data: TrendPoint[]; commodity: string; loading: boolean }) {
  if (loading)
    return (
      <div className="bg-card border border-border rounded-2xl p-4">
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    );
  if (!data.length) return null;
  const latest = data[data.length - 1]?.price ?? 0;
  const first = data[0]?.price ?? 0;
  const isUp = latest > first;
  const pct = first > 0 ? (((latest - first) / first) * 100).toFixed(1) : "0";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-2xl p-4 space-y-3"
      data-ocid="mandi_prices.trend_chart"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{getCropEmoji(commodity)}</span>
          <p className="font-bold text-base text-foreground">
            {commodity} — 7 दिन
          </p>
        </div>
        <span
          className={`text-lg font-bold ${isUp ? "text-green-600" : "text-red-500"}`}
        >
          {isUp ? "↑" : "↓"} {pct}%
        </span>
      </div>
      <ResponsiveContainer width="100%" height={120}>
        <AreaChart
          data={data}
          margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor={isUp ? "#22c55e" : "#ef4444"}
                stopOpacity={0.3}
              />
              <stop
                offset="95%"
                stopColor={isUp ? "#22c55e" : "#ef4444"}
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="day"
            tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `₹${v}`}
          />
          <Tooltip
            contentStyle={{
              background: "var(--card)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              fontSize: 12,
            }}
            formatter={(v: number) => [
              `₹${v.toLocaleString("en-IN")}`,
              "Modal",
            ]}
          />
          <Area
            type="monotone"
            dataKey="price"
            stroke={isUp ? "#22c55e" : "#ef4444"}
            strokeWidth={2}
            fill="url(#trendGrad)"
            dot={false}
            animationDuration={800}
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}

// ─── Price Card (extra large for farmers) ────────────────────────────────────

function MandiCard({
  commodity,
  market,
  state,
  modalPrice,
  minPrice,
  maxPrice,
  arrivalDate,
  unit,
  index,
  hasAlert,
  trend,
  onSelect,
  isSelected,
}: {
  commodity: string;
  market: string;
  state: string;
  modalPrice: number;
  minPrice: number;
  maxPrice: number;
  arrivalDate: string;
  unit: string;
  index: number;
  hasAlert: boolean;
  trend: "up" | "down" | "stable";
  onSelect: () => void;
  isSelected: boolean;
}) {
  const emoji = getCropEmoji(commodity);
  const trendColor =
    trend === "up"
      ? "text-green-600"
      : trend === "down"
        ? "text-red-500"
        : "text-muted-foreground";
  const trendArrow = trend === "up" ? "↑" : trend === "down" ? "↓" : "→";

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.5), duration: 0.35 }}
      onClick={onSelect}
      data-ocid={`mandi_prices.item.${index + 1}`}
      className={`w-full text-left bg-card rounded-2xl p-4 shadow-sm border transition-all duration-200 space-y-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 active:scale-98 ${
        isSelected
          ? "border-primary shadow-md ring-1 ring-primary/30"
          : "border-border hover:border-primary/40 hover:shadow-md"
      }`}
    >
      {/* Emoji + name */}
      <div className="flex items-center gap-3">
        <span className="text-[48px] leading-none flex-shrink-0 w-16 h-16 flex items-center justify-center bg-muted rounded-xl">
          {emoji}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-display font-bold text-2xl text-foreground leading-tight">
              {commodity}
            </h3>
            {hasAlert && (
              <Badge className="bg-secondary/20 text-secondary-foreground border-secondary/40 text-xs px-2 py-0.5">
                ⚡ Alert
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground truncate">
            📍 {market}, {state}
          </p>
        </div>
      </div>

      {/* Price — very large */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs text-muted-foreground mb-0.5">आज का भाव</p>
          <p
            className={`text-3xl font-display font-bold leading-none ${
              trend === "up"
                ? "text-green-600"
                : trend === "down"
                  ? "text-red-500"
                  : "text-foreground"
            }`}
          >
            ₹ {modalPrice.toLocaleString("en-IN")}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">{unit}</p>
        </div>
        <span
          className={`text-4xl leading-none font-bold ${trendColor}`}
          aria-label={trend}
        >
          {trendArrow}
        </span>
      </div>

      {/* Min-Max */}
      <div className="flex items-center justify-between bg-muted/50 rounded-xl px-3 py-2">
        <span className="text-sm text-muted-foreground">
          Min{" "}
          <span className="font-bold text-foreground">
            ₹{minPrice.toLocaleString("en-IN")}
          </span>
        </span>
        <div className="w-px h-4 bg-border" />
        <span className="text-sm text-muted-foreground">
          Max{" "}
          <span className="font-bold text-foreground">
            ₹{maxPrice.toLocaleString("en-IN")}
          </span>
        </span>
      </div>

      {arrivalDate && (
        <p className="text-xs text-muted-foreground">🗓 {arrivalDate}</p>
      )}
    </motion.button>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function MandiPricesPage() {
  useAppStore((s) => s.lang);
  const [search, setSearch] = useState("");
  const [selectedCrop, setSelectedCrop] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedCommodity, setSelectedCommodity] = useState<string | null>(
    null,
  );
  const [trendData, setTrendData] = useState<TrendPoint[]>([]);
  const [trendLoading, setTrendLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [lastFetchedAt, setLastFetchedAt] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const { prices, loading, error, setFilters, refetch } = useMandiPrices();

  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    resetTranscript,
    isSupported,
  } = useVoiceSearch();

  // Voice → search
  useEffect(() => {
    if (transcript) {
      setSearch(transcript);
      setFilters({ commodity: transcript });
      resetTranscript();
    }
  }, [transcript, setFilters, resetTranscript]);

  useEffect(() => {
    if (!loading && prices.length > 0) {
      setLastUpdated(new Date());
      setLastFetchedAt(new Date().toISOString());
      // Shadow-write first 10 prices to Supabase (fire-and-forget)
      if (isSupabaseConfigured()) {
        for (const p of prices.slice(0, 10)) {
          void supabaseSaveMandiPrice({
            commodity: p.commodity,
            market: p.market,
            state: p.state,
            modal_price: p.modalPrice,
            min_price: p.minPrice,
            max_price: p.maxPrice,
            unit: p.unit,
            arrival_date: p.arrivalDate,
            source: "agmarknet",
          });
        }
      }
    }
  }, [loading, prices]);

  const handleCropSelect = useCallback(
    (value: string) => {
      setSelectedCrop(value);
      setSearch(value);
      setFilters({ commodity: value, state: selectedState });
    },
    [setFilters, selectedState],
  );

  const handleStateChange = useCallback(
    (state: string) => {
      setSelectedState(state);
      setFilters({ state, commodity: selectedCrop });
    },
    [setFilters, selectedCrop],
  );

  const filtered = useMemo(() => {
    let result = prices;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((p) => p.commodity.toLowerCase().includes(q));
    }
    return result.slice(0, 50);
  }, [prices, search]);

  const availableStates = useMemo(() => {
    const s = new Set(prices.map((p) => p.state).filter(Boolean));
    return Array.from(s).sort();
  }, [prices]);

  const priceAverages = useMemo(() => {
    const map: Record<string, number[]> = {};
    for (const p of prices) {
      const key = p.commodity.toLowerCase();
      if (!map[key]) map[key] = [];
      map[key].push(p.modalPrice);
    }
    const avgs: Record<string, number> = {};
    for (const [k, vals] of Object.entries(map)) {
      avgs[k] = vals.reduce((a, b) => a + b, 0) / vals.length;
    }
    return avgs;
  }, [prices]);

  function getTrend(
    commodity: string,
    modalPrice: number,
  ): "up" | "down" | "stable" {
    const avg = priceAverages[commodity.toLowerCase()] ?? modalPrice;
    const diff = (modalPrice - avg) / (avg || 1);
    if (diff > 0.05) return "up";
    if (diff < -0.05) return "down";
    return "stable";
  }

  function hasAlert(commodity: string, modalPrice: number): boolean {
    const avg = priceAverages[commodity.toLowerCase()] ?? modalPrice;
    return Math.abs((modalPrice - avg) / (avg || 1)) > 0.1;
  }

  const loadTrend = useCallback(async (commodity: string) => {
    setTrendLoading(true);
    setTrendData([]);
    try {
      const data = await fetchMandiPrices(commodity);
      if (data.length === 0) {
        setTrendLoading(false);
        return;
      }
      const byDate: Record<string, number[]> = {};
      for (const p of data) {
        const d = p.arrivalDate || "Today";
        if (!byDate[d]) byDate[d] = [];
        byDate[d].push(p.modalPrice);
      }
      const points: TrendPoint[] = Object.entries(byDate)
        .slice(0, 7)
        .map(([day, vals]) => ({
          day: day.slice(-5) || day,
          price: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length),
        }));
      setTrendData(points.length > 1 ? points : []);
    } catch {
      setTrendData([]);
    } finally {
      setTrendLoading(false);
    }
  }, []);

  const handleCardSelect = useCallback(
    (commodity: string) => {
      if (selectedCommodity === commodity) {
        setSelectedCommodity(null);
        setTrendData([]);
      } else {
        setSelectedCommodity(commodity);
        void loadTrend(commodity);
      }
    },
    [selectedCommodity, loadTrend],
  );

  // Read all prices aloud
  function readPricesAloud() {
    const text = filtered
      .slice(0, 10)
      .map((p) => `${p.commodity}: ₹${p.modalPrice} प्रति ${p.unit}`)
      .join(". ");
    speak(`आज के मंडी भाव। ${text}`);
  }

  const timeAgo = lastUpdated
    ? `Updated ${lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`
    : "Fetching live data...";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-4 space-y-5 pb-10"
      data-ocid="mandi_prices.page"
    >
      {/* ── Header ── */}
      <div className="flex items-center gap-3">
        <span className="text-5xl">💰</span>
        <div className="flex-1 min-w-0">
          <h1 className="font-display text-3xl font-bold text-foreground leading-tight">
            आज के मंडी भाव
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Live · Agmarknet ·{" "}
            <span className="text-primary/80">{timeAgo}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          data-ocid="mandi_prices.refresh_button"
          aria-label="Refresh"
          className="w-12 h-12 rounded-xl bg-muted border border-border flex items-center justify-center text-muted-foreground hover:text-primary transition-colors active:scale-95"
        >
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* ── Hear prices + Voice search ── */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={readPricesAloud}
          data-ocid="mandi_prices.hear_button"
          className="py-4 rounded-2xl bg-yellow-500 dark:bg-yellow-600 text-white font-bold text-lg flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all"
        >
          🔊 दाम सुनें
        </button>
        {isSupported && (
          <button
            type="button"
            onClick={isListening ? stopListening : startListening}
            data-ocid="mandi_prices.voice_button"
            aria-label={isListening ? "रुकें" : "फसल बोलें"}
            className={`py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all text-white ${
              isListening
                ? "bg-destructive animate-pulse"
                : "bg-orange-500 dark:bg-orange-600"
            }`}
          >
            <span className="text-2xl">{isListening ? "🛑" : "🎤"}</span>
            {isListening ? "सुन रहा..." : "फसल बोलें"}
          </button>
        )}
        {!isSupported && (
          <div className="py-4 rounded-2xl bg-muted border border-border flex items-center justify-center gap-2 text-muted-foreground">
            <MicOff size={16} />
            <span className="text-sm">Voice नहीं</span>
          </div>
        )}
      </div>

      {/* ── Text search ── */}
      <input
        ref={searchRef}
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onKeyDown={(e) =>
          e.key === "Enter" && setFilters({ commodity: search.trim() })
        }
        placeholder="🔍 फसल खोजें... जैसे Wheat, Onion"
        data-ocid="mandi_prices.search_input"
        className="w-full h-14 pl-4 pr-4 rounded-2xl border border-input bg-card text-base font-body focus:outline-none focus:ring-2 focus:ring-primary/40 placeholder:text-muted-foreground/60"
      />

      {/* ── Crop filter pills ── */}
      <div
        className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide"
        data-ocid="mandi_prices.crop_filters"
      >
        {CROP_FILTERS.map((crop) => (
          <button
            key={crop.value}
            type="button"
            onClick={() => handleCropSelect(crop.value)}
            data-ocid={`mandi_prices.crop_filter.${crop.value || "all"}`}
            className={`flex-shrink-0 flex items-center gap-2 px-4 py-3 min-h-[52px] rounded-full border font-body text-base font-semibold transition-all active:scale-95 ${
              selectedCrop === crop.value
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-card border-border text-foreground hover:border-primary/50"
            }`}
          >
            <span className="text-xl">{crop.emoji}</span>
            <span>{crop.labelHi}</span>
          </button>
        ))}
      </div>

      {/* ── State dropdown ── */}
      <div className="flex items-center gap-2">
        <span className="text-lg">🗺</span>
        <select
          value={selectedState}
          onChange={(e) => handleStateChange(e.target.value)}
          data-ocid="mandi_prices.state_select"
          className="flex-1 h-14 px-4 rounded-2xl border border-input bg-card text-base font-body focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground"
        >
          <option value="">सभी राज्य</option>
          {availableStates.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        {selectedState && (
          <button
            type="button"
            onClick={() => handleStateChange("")}
            data-ocid="mandi_prices.clear_state_button"
            className="w-14 h-14 rounded-2xl border border-border bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground text-xl active:scale-95"
          >
            ✕
          </button>
        )}
      </div>

      {/* ── Loading ── */}
      {loading && (
        <div
          className="grid grid-cols-2 gap-3"
          data-ocid="mandi_prices.loading_state"
        >
          {Array.from({ length: 4 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
            <PriceCardSkeleton key={i} />
          ))}
        </div>
      )}

      {/* ── Error ── */}
      {!loading && error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-card border border-amber-300/60 rounded-2xl p-5 space-y-3"
          data-ocid="mandi_prices.error_state"
        >
          <div className="flex items-center gap-3 text-amber-600 dark:text-amber-400">
            <AlertTriangle size={24} />
            <p className="font-bold text-base">Agmarknet से जोड़ रहे हैं...</p>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            data-ocid="mandi_prices.retry_button"
            className="flex items-center gap-2 h-14 px-6 bg-primary text-primary-foreground rounded-2xl text-base font-bold hover:bg-primary/90 transition-all active:scale-95"
          >
            <RefreshCw size={16} /> फिर कोशिश करें
          </button>
        </motion.div>
      )}

      {/* ── Empty state ── */}
      {!loading && !error && filtered.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl p-10 text-center"
          data-ocid="mandi_prices.empty_state"
        >
          <span className="text-6xl mb-4 block">🌾</span>
          <p className="font-bold text-xl text-foreground">कोई भाव नहीं मिला</p>
          <p className="text-base text-muted-foreground mt-1">
            दूसरी फसल या राज्य चुनें
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSelectedCrop("");
              handleCropSelect("");
            }}
            data-ocid="mandi_prices.reset_button"
            className="mt-5 flex items-center gap-2 mx-auto h-14 px-6 bg-primary text-primary-foreground rounded-2xl text-base font-bold hover:bg-primary/90 active:scale-95 transition-all"
          >
            सभी दिखाएं <ArrowRight size={16} />
          </button>
        </motion.div>
      )}

      {/* ── Price cards grid ── */}
      {!loading && filtered.length > 0 && (
        <>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              {filtered.length} फसलें · ₹/क्विंटल
            </span>
            <div className="flex items-center gap-3">
              <UpdatedBadge lastUpdated={lastFetchedAt} isLoading={loading} />
              {selectedCommodity && (
                <span className="text-sm text-primary font-medium">
                  {getCropEmoji(selectedCommodity)} Trend देखें ↓
                </span>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3" data-ocid="mandi_prices.list">
            <AnimatePresence>
              {filtered.map((p, i) => (
                <MandiCard
                  key={`${p.commodity}-${p.market}-${p.state}-${i}`}
                  commodity={p.commodity}
                  market={p.market}
                  state={p.state}
                  modalPrice={p.modalPrice}
                  minPrice={p.minPrice}
                  maxPrice={p.maxPrice}
                  arrivalDate={p.arrivalDate}
                  unit={p.unit}
                  index={i}
                  hasAlert={hasAlert(p.commodity, p.modalPrice)}
                  trend={getTrend(p.commodity, p.modalPrice)}
                  onSelect={() => handleCardSelect(p.commodity)}
                  isSelected={selectedCommodity === p.commodity}
                />
              ))}
            </AnimatePresence>
          </div>
        </>
      )}

      {/* ── Trend chart ── */}
      {(selectedCommodity || trendLoading) && (
        <TrendChart
          data={trendData}
          commodity={selectedCommodity ?? ""}
          loading={trendLoading}
        />
      )}
    </motion.div>
  );
}
