import { speakText } from "@/components/AccessibilityBar";
import { Testimonials } from "@/components/Testimonials";
import { VoiceInput } from "@/components/VoiceInput";
import { Skeleton } from "@/components/ui/skeleton";
import {
  type NewsArticle,
  cacheAgeLabel,
  fetchAllNews,
  getNewsCache,
  saveNewsCache,
} from "@/lib/api/newsHub";
import { useMandiPrices } from "@/lib/hooks/useMandiPrices";
import { useWeather } from "@/lib/hooks/useWeather";
import { t } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";
import { supabaseGetDetections } from "@/lib/supabase";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Cloud,
  Droplets,
  ExternalLink,
  Leaf,
  MapPin,
  RefreshCw,
  Thermometer,
  Tractor,
  TrendingDown,
  TrendingUp,
  Wifi,
  WifiOff,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

// ─── Feature buttons (illiteracy-friendly 2×2+1 grid) ────────────────────────

const FEATURE_ACTIONS = [
  {
    to: "/crop-disease",
    icon: Leaf,
    emoji: "🌿",
    label: {
      en: "Crop Doctor",
      hi: "फसल डॉक्टर",
      ta: "பயிர் டாக்டர்",
      te: "పంట డాక్టర్",
      kn: "ಬೆಳೆ ವೈದ್ಯ",
      bn: "ফসল ডাক্তার",
      gu: "પાક ડૉક્ટર",
      mr: "पीक डॉक्टर",
      pa: "ਫਸਲ ਡਾਕਟਰ",
    },
    audioMsg: {
      en: "Opening Crop Doctor",
      hi: "फसल डॉक्टर खुल रहा है",
      ta: "பயிர் டாக்டர் திறக்கிறது",
      te: "పంట డాక్టర్ తెరుచుకుంటోంది",
    },
    bg: "bg-[oklch(0.48_0.22_140)]",
    ring: "hover:ring-[oklch(0.48_0.22_140_/_0.45)]",
    ocid: "dashboard.feature.crop_doctor",
    fullWidth: false,
  },
  {
    to: "/mandi-prices",
    icon: TrendingUp,
    emoji: "💰",
    label: {
      en: "Market Prices",
      hi: "मंडी भाव",
      ta: "சந்தை விலை",
      te: "మండీ ధర",
      kn: "ಮಂಡಿ ಬೆಲೆ",
      bn: "মণ্ডি দাম",
      gu: "મંડી ભાવ",
      mr: "मंडी भाव",
      pa: "ਮੰਡੀ ਭਾਅ",
    },
    audioMsg: {
      en: "Showing market prices",
      hi: "मंडी के भाव दिखा रहे हैं",
      ta: "சந்தை விலை காட்டுகிறோம்",
      te: "మండి ధరలు చూపిస్తున్నాం",
    },
    bg: "bg-[oklch(0.62_0.22_80)]",
    ring: "hover:ring-[oklch(0.62_0.22_80_/_0.45)]",
    ocid: "dashboard.feature.mandi_prices",
    fullWidth: false,
  },
  {
    to: "/tool-rental",
    icon: Tractor,
    emoji: "🚜",
    label: {
      en: "Machine Rental",
      hi: "किराए पर मशीन",
      ta: "இயந்திர வாடகை",
      te: "మెషీన్ అద్దె",
      kn: "ಯಂತ್ರ ಬಾಡಿಗೆ",
      bn: "মেশিন ভাড়া",
      gu: "મশીન ભાડું",
      mr: "मशीन भाड्याने",
      pa: "ਮਸ਼ੀਨ ਕਿਰਾਇਆ",
    },
    audioMsg: {
      en: "Opening machine rental",
      hi: "मशीन किराया खुल रहा है",
      ta: "இயந்திர வாடகை திறக்கிறது",
      te: "మెషీన్ అద్దె తెరుచుకుంటోంది",
    },
    bg: "bg-[oklch(0.62_0.22_55)]",
    ring: "hover:ring-[oklch(0.62_0.22_55_/_0.45)]",
    ocid: "dashboard.feature.tool_rental",
    fullWidth: false,
  },
  {
    to: "/weather",
    icon: Cloud,
    emoji: "⛅",
    label: {
      en: "Weather Alert",
      hi: "मौसम अलर्ट",
      ta: "வானிலை",
      te: "వాతావరణం",
      kn: "ಹವಾಮಾನ",
      bn: "আবহাওয়া",
      gu: "હવામાન",
      mr: "हवामान",
      pa: "ਮੌਸਮ",
    },
    audioMsg: {
      en: "Loading weather forecast",
      hi: "मौसम जानकारी लोड हो रही है",
      ta: "வானிலை தகவல் ஏற்றுகிறது",
      te: "వాతావరణ సమాచారం లోడ్ అవుతోంది",
    },
    bg: "bg-[oklch(0.52_0.22_230)]",
    ring: "hover:ring-[oklch(0.52_0.22_230_/_0.45)]",
    ocid: "dashboard.feature.weather",
    fullWidth: false,
  },
  {
    to: "/chatbot",
    icon: Bot,
    emoji: "🤖",
    label: {
      en: "AI Helper",
      hi: "AI सहायक",
      ta: "AI உதவியாளர்",
      te: "AI సహాయకుడు",
      kn: "AI ಸಹಾಯಕ",
      bn: "AI সহায়ক",
      gu: "AI સહાયક",
      mr: "AI सहाय्यक",
      pa: "AI ਸਹਾਇਕ",
    },
    audioMsg: {
      en: "Opening AI helper",
      hi: "AI सहायक खुल रहा है",
      ta: "AI உதவியாளர் திறக்கிறது",
      te: "AI సహాయకుడు తెరుచుకుంటోంది",
    },
    bg: "bg-[oklch(0.52_0.22_290)]",
    ring: "hover:ring-[oklch(0.52_0.22_290_/_0.45)]",
    ocid: "dashboard.feature.ai_chat",
    fullWidth: true,
  },
] as const;

function featureLabel(
  item: (typeof FEATURE_ACTIONS)[number],
  lang: string,
): string {
  const labels = item.label as Record<string, string>;
  return labels[lang] ?? labels.en;
}

function featureAudio(
  item: (typeof FEATURE_ACTIONS)[number],
  lang: string,
): string {
  const msgs = item.audioMsg as Record<string, string>;
  return msgs[lang] ?? msgs.en;
}

// ─── Weather Widget ───────────────────────────────────────────────────────────

function WeatherWidget() {
  const { forecast, loading, error, irrigationAlert, refetch } = useWeather();

  if (loading) {
    return (
      <div
        className="card-elevated p-4 space-y-3"
        data-ocid="dashboard.weather_loading_state"
      >
        <Skeleton className="h-4 w-32" />
        <div className="flex gap-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-16 w-16 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !forecast) {
    return (
      <div
        className="card-elevated p-4 flex items-center gap-3 text-muted-foreground"
        data-ocid="dashboard.weather_error_state"
      >
        <Cloud size={20} />
        <span className="text-sm">{error ?? "Weather unavailable"}</span>
        <button
          type="button"
          onClick={refetch}
          className="ml-auto p-1 hover:text-foreground transition-colors"
          aria-label="Retry weather"
        >
          <RefreshCw size={14} />
        </button>
      </div>
    );
  }

  const today = forecast.daily[0];
  const nextDays = forecast.daily.slice(1, 5);

  return (
    <div
      className="card-elevated overflow-hidden"
      data-ocid="dashboard.weather_widget"
    >
      {irrigationAlert?.shouldSkip && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-2.5 flex items-center gap-2">
          <Droplets size={16} className="text-amber-600 flex-shrink-0" />
          <p className="text-xs font-body text-amber-700 dark:text-amber-400 leading-snug">
            {irrigationAlert.reason}
          </p>
        </div>
      )}
      <div className="p-4 flex items-center gap-4 border-b border-border/50">
        <div className="text-4xl">{today?.weatherEmoji}</div>
        <div className="min-w-0">
          <p className="font-display font-bold text-lg text-foreground leading-tight">
            {today?.weatherDescription}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <Thermometer size={12} className="text-muted-foreground" />
            <span className="text-xs text-muted-foreground">
              {today?.tempMin}°–{today?.tempMax}°C
            </span>
            {(today?.precipitationMm ?? 0) > 0 && (
              <>
                <Droplets size={12} className="text-blue-500" />
                <span className="text-xs text-blue-600 dark:text-blue-400">
                  {today?.precipitationMm?.toFixed(1)} mm
                </span>
              </>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={refetch}
          className="ml-auto p-1.5 rounded-md hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Refresh weather"
          data-ocid="dashboard.weather_refresh_button"
        >
          <RefreshCw size={14} />
        </button>
      </div>
      <div className="flex overflow-x-auto px-3 py-3 gap-2 scrollbar-hide">
        {nextDays.map((day) => (
          <div
            key={day.date}
            className={`flex-shrink-0 flex flex-col items-center gap-1 px-3 py-2 rounded-xl min-w-[64px] ${day.irrigationSkip ? "bg-blue-500/10" : "bg-muted/50"}`}
          >
            <span className="text-[10px] font-body text-muted-foreground">
              {new Date(`${day.date}T12:00:00`).toLocaleDateString("en-IN", {
                weekday: "short",
              })}
            </span>
            <span className="text-lg">{day.weatherEmoji}</span>
            <span className="text-[10px] font-mono text-foreground">
              {day.tempMax}°
            </span>
            {day.precipitationMm > 0 && (
              <span className="text-[9px] text-blue-500">
                {day.precipitationMm.toFixed(0)}mm
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── News Widget ──────────────────────────────────────────────────────────────

function NewsWidget() {
  const navigate = useNavigate();
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatedLabel, setUpdatedLabel] = useState<string>("");
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    const cached = getNewsCache();
    if (cached) {
      setArticles(cached.articles.slice(0, 3));
      setUpdatedLabel(`Updated ${cacheAgeLabel(cached.fetchedAt)}`);
      setLoading(false);
    }
    fetchAllNews()
      .then((fresh) => {
        if (fresh.length > 0) {
          saveNewsCache(fresh);
          setArticles(fresh.slice(0, 3));
          setUpdatedLabel("Updated just now");
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const categoryColor: Record<string, string> = {
    schemes: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    weather: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
    markets: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    pest: "bg-red-500/10 text-red-600 dark:text-red-400",
    general: "bg-muted text-muted-foreground",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display font-semibold text-sm text-muted-foreground uppercase tracking-wide">
          Agriculture Headlines
        </h2>
        <button
          type="button"
          onClick={() => navigate({ to: "/news-hub" })}
          data-ocid="dashboard.view_all_news_link"
          className="text-xs text-primary hover:underline font-body"
        >
          All News →
        </button>
      </div>
      <div
        className="card-elevated overflow-hidden"
        data-ocid="dashboard.news_widget"
      >
        {loading && articles.length === 0 ? (
          <div
            className="p-4 space-y-3"
            data-ocid="dashboard.news_loading_state"
          >
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-1.5">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div
            className="p-4 flex items-center gap-3 text-muted-foreground"
            data-ocid="dashboard.news_empty_state"
          >
            <WifiOff size={16} />
            <span className="text-sm">
              News unavailable — check back shortly
            </span>
          </div>
        ) : (
          <>
            {articles.map((article, i) => (
              <div
                key={article.id}
                data-ocid={`dashboard.news_item.${i + 1}`}
                className={`px-4 py-3 ${i < articles.length - 1 ? "border-b border-border/50" : ""} hover:bg-muted/20 transition-colors`}
              >
                <div className="flex items-start gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-body font-medium text-foreground leading-snug line-clamp-2">
                      {article.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${categoryColor[article.category] ?? categoryColor.general}`}
                      >
                        {article.category}
                      </span>
                      <span className="text-[10px] text-muted-foreground truncate">
                        {article.source}
                      </span>
                    </div>
                  </div>
                  {article.url && (
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-shrink-0 p-1 text-muted-foreground hover:text-primary transition-colors"
                      aria-label="Open article"
                      data-ocid={`dashboard.news_link.${i + 1}`}
                    >
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
            ))}
            <div className="px-4 py-2 bg-muted/30 border-t border-border/50 flex items-center justify-between">
              <span className="text-[10px] text-muted-foreground">
                {updatedLabel}
              </span>
              <button
                type="button"
                onClick={() => navigate({ to: "/news-hub" })}
                data-ocid="dashboard.news_see_more_button"
                className="text-[11px] text-primary hover:underline font-body flex items-center gap-1"
              >
                See more <ArrowRight size={10} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── API Health Widget ────────────────────────────────────────────────────────

const API_KEYS = [
  "VITE_GEMINI_API_KEY",
  "VITE_GROQ_API_KEY",
  "VITE_OPENWEATHERMAP_KEY",
  "VITE_AGMARKNET_KEY",
  "VITE_PLANTNET_KEY",
  "VITE_KINDWISE_KEY",
  "VITE_NEWSAPI_KEY",
  "VITE_GNEWS_KEY",
  "VITE_OPENROUTER_API_KEY",
  "VITE_ALPHA_VANTAGE_KEY",
] as const;

function ApiHealthWidget() {
  const navigate = useNavigate();
  const activeCount = API_KEYS.filter(
    (k) => !!(import.meta.env as Record<string, string | undefined>)[k],
  ).length;
  const total = API_KEYS.length;
  const ratio = activeCount / total;
  const dotColor =
    ratio >= 0.6
      ? "bg-primary"
      : ratio >= 0.3
        ? "bg-amber-500"
        : "bg-destructive";
  const statusText =
    ratio >= 0.6 ? "Good" : ratio >= 0.3 ? "Partial" : "Limited";

  return (
    <button
      type="button"
      onClick={() => navigate({ to: "/api-health" })}
      data-ocid="dashboard.api_health_widget"
      className="card-elevated p-4 flex items-center gap-3 hover:bg-muted/20 transition-colors text-left w-full"
    >
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <div
          className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${dotColor} shadow-sm`}
        />
        <div className="min-w-0">
          <p className="text-sm font-body font-semibold text-foreground">
            {activeCount} of {total} data sources active
          </p>
          <p className="text-xs text-muted-foreground">
            API health: <span className="font-medium">{statusText}</span>
          </p>
        </div>
      </div>
      {activeCount === 0 ? (
        <WifiOff size={16} className="text-muted-foreground flex-shrink-0" />
      ) : (
        <Wifi size={16} className="text-primary flex-shrink-0" />
      )}
    </button>
  );
}

// ─── Price Row ────────────────────────────────────────────────────────────────

function PriceRow({
  commodity,
  market,
  modalPrice,
  idx,
}: { commodity: string; market: string; modalPrice: number; idx: number }) {
  return (
    <tr
      data-ocid={`dashboard.price_row.${idx}`}
      className="border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors"
    >
      <td className="px-4 py-2.5 font-body font-medium text-foreground">
        {commodity}
      </td>
      <td className="px-4 py-2.5 text-muted-foreground text-xs truncate max-w-[120px]">
        {market}
      </td>
      <td className="px-4 py-2.5 text-right font-mono font-semibold text-foreground">
        ₹{modalPrice.toLocaleString("en-IN")}
      </td>
    </tr>
  );
}

// ─── Recent Detections Widget ─────────────────────────────────────────────────

function RecentDetectionsWidget() {
  const navigate = useNavigate();
  const { userPrincipal } = useAppStore();
  type DetectionItem = {
    disease_name: string;
    created_at?: string;
    crop_type: string;
  };
  const [detections, setDetections] = useState<DetectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (fetchedRef.current || !userPrincipal) return;
    fetchedRef.current = true;
    supabaseGetDetections(userPrincipal)
      .then((data) => setDetections(data.slice(0, 3)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [userPrincipal]);

  if (loading) {
    return (
      <div
        className="card-elevated p-4 space-y-2"
        data-ocid="dashboard.detections_loading_state"
      >
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-8 w-full" />
        ))}
      </div>
    );
  }

  if (detections.length === 0) {
    return (
      <div
        className="card-elevated p-4 flex items-center gap-3 text-muted-foreground"
        data-ocid="dashboard.detections_empty_state"
        onClick={() => navigate({ to: "/crop-disease" })}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ")
            navigate({ to: "/crop-disease" });
        }}
      >
        <Leaf size={16} className="text-primary flex-shrink-0" />
        <span className="text-sm">
          No crop checks yet — tap Crop Doctor to start
        </span>
        <ArrowRight size={14} className="ml-auto text-muted-foreground" />
      </div>
    );
  }

  return (
    <div
      className="card-elevated overflow-hidden"
      data-ocid="dashboard.recent_detections"
    >
      {detections.map((d, i) => (
        <div
          key={`det-${d.disease_name}-${d.created_at ?? i}`}
          data-ocid={`dashboard.detection_item.${i + 1}`}
          className={`px-4 py-3 flex items-center gap-3 ${i < detections.length - 1 ? "border-b border-border/50" : ""} hover:bg-muted/20 transition-colors`}
        >
          <span className="text-xl">🌿</span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground truncate">
              {d.disease_name}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {d.crop_type}
            </p>
          </div>
          {d.created_at && (
            <span className="text-[10px] text-muted-foreground flex-shrink-0">
              {new Date(d.created_at).toLocaleDateString("en-IN", {
                month: "short",
                day: "numeric",
              })}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Dashboard Page ───────────────────────────────────────────────────────────

export default function DashboardPage() {
  const lang = useAppStore((s) => s.lang);
  const userName = useAppStore((s) => s.userName);
  const navigate = useNavigate();
  const {
    prices,
    loading: pricesLoading,
    error: pricesError,
  } = useMandiPrices();
  const hasSpoken = useRef(false);

  // Speak welcome greeting on first load
  useEffect(() => {
    if (hasSpoken.current) return;
    hasSpoken.current = true;
    const greetMsg =
      lang === "hi"
        ? "Argi Ai. कोई भी तस्वीर छूकर मदद लें।"
        : lang === "ta"
          ? "Argi Ai. உதவி பெற ஒரு படத்தை தொடுங்கள்."
          : lang === "te"
            ? "Argi Ai. సహాయం పొందడానికి ఒక చిత్రాన్ని నొక్కండి."
            : "Argi Ai. Tap a picture to get help.";
    const timer = setTimeout(() => speakText(greetMsg, lang), 900);
    return () => clearTimeout(timer);
  }, [lang]);

  function handleFeatureTap(item: (typeof FEATURE_ACTIONS)[number]) {
    speakText(featureAudio(item, lang), lang);
    setTimeout(() => navigate({ to: item.to }), 350);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="p-4 lg:p-6 space-y-6"
      data-ocid="dashboard.page"
    >
      {/* Enhanced Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="gradient-subtle rounded-2xl p-5 border border-border relative overflow-hidden"
      >
        <div className="relative z-10">
          <h1 className="font-display text-2xl font-bold text-foreground">
            {t("welcome", lang)}, {userName || "Kisan"}! 🌾
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {t("farmingCompanion", lang)} — AI-powered crop doctor, market prices, and weather alerts
          </p>
          <div className="flex gap-2 mt-3 flex-wrap">
            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-medium">
              200+ Languages
            </span>
            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-medium">
              Free & Secure
            </span>
            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-medium">
              Voice Support
            </span>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
      </motion.div>

      {/* ── ILLITERACY-FRIENDLY 2×2+1 FEATURE GRID ──────────────────────── */}
      <div data-ocid="dashboard.feature_grid">
        <div className="grid grid-cols-2 gap-4 mb-4">
          {FEATURE_ACTIONS.filter((a) => !a.fullWidth).map((item, i) => (
            <motion.button
              key={item.to}
              type="button"
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.06 + i * 0.08 }}
              whileHover={{ scale: 1.04, y: -3 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => handleFeatureTap(item)}
              data-ocid={item.ocid}
              className={`${item.bg} text-white rounded-3xl flex flex-col items-center justify-center gap-3 min-h-[130px] shadow-lg ring-4 ring-transparent ${item.ring} transition-all duration-200 cursor-pointer`}
              aria-label={featureLabel(item, lang)}
            >
              <span
                className="text-5xl leading-none select-none"
                role="img"
                aria-hidden="true"
              >
                {item.emoji}
              </span>
              <span className="font-display font-bold text-sm text-center leading-tight px-2 drop-shadow-sm">
                {featureLabel(item, lang)}
              </span>
            </motion.button>
          ))}
        </div>

        {/* Full-width AI Chat */}
        {FEATURE_ACTIONS.filter((a) => a.fullWidth).map((item) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.to}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.38 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleFeatureTap(item)}
              data-ocid={item.ocid}
              className={`${item.bg} text-white rounded-3xl w-full flex items-center justify-center gap-4 min-h-[80px] shadow-lg transition-all duration-200 cursor-pointer ring-4 ring-transparent ${item.ring}`}
              aria-label={featureLabel(item, lang)}
            >
              <Icon size={40} strokeWidth={1.8} />
              <span className="font-display font-bold text-xl">
                {featureLabel(item, lang)}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* API Health */}
      <ApiHealthWidget />

      {/* Recent Detections */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-semibold text-sm text-muted-foreground uppercase tracking-wide">
            Recent Crop Checks
          </h2>
          <button
            type="button"
            onClick={() => navigate({ to: "/crop-disease" })}
            data-ocid="dashboard.view_detections_link"
            className="text-xs text-primary hover:underline font-body"
          >
            Check Crop →
          </button>
        </div>
        <RecentDetectionsWidget />
      </div>

      {/* News Headlines */}
      <NewsWidget />

      {/* Weather */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-semibold text-sm text-muted-foreground uppercase tracking-wide">
            {t("weather", lang)} & Irrigation
          </h2>
          <button
            type="button"
            onClick={() => navigate({ to: "/weather" })}
            data-ocid="dashboard.view_weather_link"
            className="text-xs text-primary hover:underline font-body"
          >
            Full Forecast →
          </button>
        </div>
        <WeatherWidget />
      </div>

      {/* Live Prices */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-semibold text-sm text-muted-foreground uppercase tracking-wide">
            Live Mandi Prices
          </h2>
          <button
            type="button"
            onClick={() => navigate({ to: "/mandi-prices" })}
            data-ocid="dashboard.view_all_prices_link"
            className="text-xs text-primary hover:underline font-body"
          >
            View All →
          </button>
        </div>
        {pricesLoading ? (
          <div
            className="card-elevated p-4 space-y-2"
            data-ocid="dashboard.prices_loading_state"
          >
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        ) : pricesError || prices.length === 0 ? (
          <div
            className="card-elevated p-4 flex items-center gap-3 text-muted-foreground"
            data-ocid="dashboard.prices_error_state"
          >
            {pricesError ? (
              <>
                <AlertTriangle size={16} className="text-amber-500" />
                <span className="text-sm">
                  Price data temporarily unavailable
                </span>
              </>
            ) : (
              <>
                <TrendingDown size={16} />
                <span className="text-sm">
                  No price data available right now
                </span>
              </>
            )}
          </div>
        ) : (
          <div
            className="card-elevated overflow-hidden"
            data-ocid="dashboard.prices_preview"
          >
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  <th className="text-left px-4 py-2.5 text-xs font-display text-muted-foreground">
                    Crop
                  </th>
                  <th className="text-left px-4 py-2.5 text-xs font-display text-muted-foreground">
                    Market
                  </th>
                  <th className="text-right px-4 py-2.5 text-xs font-display text-muted-foreground">
                    Price
                  </th>
                </tr>
              </thead>
              <tbody>
                {prices.slice(0, 5).map((p, i) => (
                  <PriceRow
                    key={`${p.commodity}-${p.market}-${i}`}
                    commodity={p.commodity}
                    market={p.market}
                    modalPrice={p.modalPrice}
                    idx={i + 1}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Market Finder CTA */}
      <motion.button
        type="button"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        onClick={() => navigate({ to: "/market-finder" })}
        data-ocid="dashboard.market_finder_cta"
        className="w-full card-elevated p-4 flex items-center gap-3 hover:bg-muted/20 transition-colors text-left"
      >
        <div className="w-10 h-10 rounded-xl bg-secondary/20 flex items-center justify-center flex-shrink-0">
          <MapPin size={20} className="text-secondary-foreground" />
        </div>
        <div className="min-w-0">
          <p className="font-display font-semibold text-sm text-foreground">
            {t("findMarketsNearMe", lang)}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t("findMarketsNearMeHint", lang)}
          </p>
        </div>
        <ArrowRight
          size={16}
          className="text-muted-foreground flex-shrink-0 ml-auto"
        />
      </motion.button>

      {/* Testimonials Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Testimonials />
      </motion.div>
    </motion.div>
  );
}
