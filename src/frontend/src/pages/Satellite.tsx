import { UpdatedBadge } from "@/components/UpdatedBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchSatelliteData } from "@/lib/api/satellite";
import type { HealthScore, NdviResult } from "@/lib/api/satellite";
import { useAppStore } from "@/lib/store";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Leaf,
  MapPin,
  RefreshCw,
  Satellite,
  Thermometer,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

// Delhi as default fallback coordinates
const DEFAULT_LAT = 28.6139;
const DEFAULT_LNG = 77.209;

// ── Health score config ──────────────────────────────────────────────────────

const HEALTH_CONFIG: Record<
  HealthScore,
  {
    cssClass: string;
    borderClass: string;
    emoji: string;
    labelHi: string;
    labelEn: string;
    tipHi: string;
    tipEn: string;
  }
> = {
  Excellent: {
    cssClass: "health-excellent",
    borderClass: "border-primary/40",
    emoji: "🌿",
    labelHi: "बेहतरीन",
    labelEn: "Excellent",
    tipHi: "आपकी फसल बहुत स्वस्थ है। नियमित देखभाल जारी रखें।",
    tipEn: "Your crop is in excellent health. Keep up regular care.",
  },
  Good: {
    cssClass: "health-good",
    borderClass: "border-secondary/40",
    emoji: "🌱",
    labelHi: "अच्छा",
    labelEn: "Good",
    tipHi: "फसल की सेहत अच्छी है। पानी और खाद का ध्यान रखें।",
    tipEn: "Crop health is good. Keep monitoring water and fertilizer.",
  },
  Fair: {
    cssClass: "health-fair",
    borderClass: "border-accent/40",
    emoji: "🍂",
    labelHi: "ठीक है",
    labelEn: "Fair",
    tipHi: "फसल को थोड़ी मदद चाहिए। सिंचाई और खाद जांचें।",
    tipEn: "Crop needs some attention. Check irrigation and nutrients.",
  },
  Poor: {
    cssClass: "health-poor",
    borderClass: "border-destructive/40",
    emoji: "⚠️",
    labelHi: "कमज़ोर",
    labelEn: "Poor",
    tipHi: "आपकी फसल को मदद चाहिए। कृषि सलाहकार से मिलें।",
    tipEn: "Your crop needs urgent help. Contact an agricultural advisor.",
  },
};

// ── Metric tile data ─────────────────────────────────────────────────────────

interface MetricTile {
  icon: React.ReactNode;
  labelHi: string;
  labelEn: string;
  value: string;
  subValue: string;
  scoreClass: string;
  gaugeValue: number;
}

function ndviScoreClass(ndvi: number): string {
  if (ndvi >= 0.65) return "health-excellent";
  if (ndvi >= 0.45) return "health-good";
  if (ndvi >= 0.25) return "health-fair";
  return "health-poor";
}

function moistureScoreClass(m: number): string {
  if (m >= 50) return "health-excellent";
  if (m >= 30) return "health-good";
  if (m >= 15) return "health-fair";
  return "health-poor";
}

function stressScoreClass(stressPct: number): string {
  if (stressPct <= 30) return "health-excellent";
  if (stressPct <= 55) return "health-good";
  if (stressPct <= 75) return "health-fair";
  return "health-poor";
}

function irrigScoreClass(need: number): string {
  if (need <= 25) return "health-excellent";
  if (need <= 50) return "health-good";
  if (need <= 75) return "health-fair";
  return "health-poor";
}

function buildMetricTiles(data: NdviResult): MetricTile[] {
  const ndviPct = Math.round(data.ndvi * 100);
  const stressPct = Math.round(data.cropStressIndex * 100);
  return [
    {
      icon: <Leaf size={20} />,
      labelHi: "वनस्पति स्वास्थ्य",
      labelEn: "Vegetation Health (NDVI)",
      value: `NDVI ${data.ndvi.toFixed(2)}`,
      subValue: `${ndviPct}%`,
      scoreClass: ndviScoreClass(data.ndvi),
      gaugeValue: ndviPct,
    },
    {
      icon: <Droplets size={20} />,
      labelHi: "मिट्टी की नमी",
      labelEn: "Soil Moisture",
      value: `${data.soilMoisture}%`,
      subValue: data.soilMoisture >= 30 ? "पर्याप्त / Good" : "कम / Low",
      scoreClass: moistureScoreClass(data.soilMoisture),
      gaugeValue: data.soilMoisture,
    },
    {
      icon: <Thermometer size={20} />,
      labelHi: "फसल तनाव",
      labelEn: "Crop Stress Index",
      value: `${stressPct}%`,
      subValue: stressPct <= 30 ? "कम तनाव / Low" : "तनाव / Stressed",
      scoreClass: stressScoreClass(stressPct),
      gaugeValue: 100 - stressPct,
    },
    {
      icon: <Activity size={20} />,
      labelHi: "सिंचाई ज़रूरत",
      labelEn: "Irrigation Need",
      value: `${data.irrigationNeed}%`,
      subValue:
        data.irrigationNeed <= 30 ? "अभी नहीं / Not now" : "ज़रूरी / Needed",
      scoreClass: irrigScoreClass(data.irrigationNeed),
      gaugeValue: 100 - data.irrigationNeed,
    },
  ];
}

function gaugeColorClass(scoreClass: string): string {
  switch (scoreClass) {
    case "health-excellent":
      return "bg-primary";
    case "health-good":
      return "bg-secondary";
    case "health-fair":
      return "bg-accent";
    default:
      return "bg-destructive";
  }
}

// ── Sub-components ───────────────────────────────────────────────────────────

function LoadingSkeletons() {
  return (
    <div className="space-y-4" data-ocid="satellite.loading_state">
      <div className="card-elevated p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-20 w-full rounded-xl" />
        <div className="health-gauge">
          <Skeleton className="h-2 w-3/4" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="card-elevated p-4 space-y-3">
            <Skeleton className="h-10 w-10 rounded-lg" />
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-3 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

function FarmHealthScoreCard({ data }: { data: NdviResult }) {
  const cfg = HEALTH_CONFIG[data.healthScore];
  const ndviGaugePct = Math.round(data.ndvi * 100);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      data-ocid="satellite.health_score_card"
      className={`card-elevated p-5 relative overflow-hidden border-2 ${cfg.borderClass}`}
    >
      <div
        className={`absolute inset-0 opacity-5 pointer-events-none ${cfg.cssClass}`}
      />
      <div className="relative z-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-muted-foreground font-body mb-1">
              खेत का स्वास्थ्य / Farm Health
            </p>
            <div className="flex items-center gap-3">
              <span className="text-5xl leading-none">{cfg.emoji}</span>
              <div>
                <p className="font-display text-3xl font-bold text-foreground leading-none">
                  {cfg.labelHi}
                </p>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {cfg.labelEn}
                </p>
              </div>
            </div>
          </div>
          <div
            data-ocid="satellite.health_badge"
            className={`px-4 py-2 rounded-full text-sm font-display font-bold flex-shrink-0 ${cfg.cssClass}`}
          >
            {data.healthScore}
          </div>
        </div>

        {/* NDVI Gauge */}
        <div className="mt-5 space-y-1.5">
          <div className="flex justify-between items-center">
            <span className="text-xs font-body text-muted-foreground">
              NDVI स्कोर / NDVI Score
            </span>
            <span className="text-xs font-mono font-bold text-foreground">
              {data.ndvi.toFixed(2)} / 1.00
            </span>
          </div>
          <div className="health-gauge" data-ocid="satellite.ndvi_gauge">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${ndviGaugePct}%` }}
              transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
              className={`health-gauge-fill ${gaugeColorClass(cfg.cssClass)}`}
            />
          </div>
          <div className="flex justify-between text-[10px] text-muted-foreground/60">
            <span>0.0 बंजर</span>
            <span>0.25 कमज़ोर</span>
            <span>0.65 स्वस्थ</span>
            <span>1.0</span>
          </div>
        </div>

        {/* Source */}
        <div className="mt-3 flex items-center gap-2">
          <Satellite
            size={12}
            className="text-muted-foreground flex-shrink-0"
          />
          <span className="text-[11px] text-muted-foreground/70">
            डेटा स्रोत: {data.source} • अपडेट:{" "}
            {new Date(
              data.fetchedAt ?? data.cachedAt ?? Date.now(),
            ).toLocaleTimeString("hi-IN", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

function MetricTileCard({ tile, index }: { tile: MetricTile; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 + index * 0.1, duration: 0.35 }}
      data-ocid={`satellite.metric_tile.${index + 1}`}
      className="card-elevated p-4 flex flex-col gap-3"
    >
      <div
        className={`health-tile w-12 h-12 cascade-in ${tile.scoreClass}`}
        style={{ animationDelay: `${index * 100}ms` }}
      >
        {tile.icon}
      </div>
      <div className="min-w-0">
        <p className="font-display font-bold text-lg text-foreground leading-none">
          {tile.value}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">{tile.subValue}</p>
        <p className="text-xs font-body text-foreground/80 mt-1 leading-snug">
          {tile.labelHi}
        </p>
        <p className="text-[10px] text-muted-foreground">{tile.labelEn}</p>
      </div>
      <div className="health-gauge">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${tile.gaugeValue}%` }}
          transition={{
            duration: 0.9,
            ease: "easeOut",
            delay: 0.3 + index * 0.1,
          }}
          className={`health-gauge-fill ${gaugeColorClass(tile.scoreClass)}`}
        />
      </div>
    </motion.div>
  );
}

function FarmerTipBanner({ healthScore }: { healthScore: HealthScore }) {
  const cfg = HEALTH_CONFIG[healthScore];
  const isAlert = healthScore === "Poor" || healthScore === "Fair";

  if (isAlert) {
    return (
      <motion.div
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.55 }}
        data-ocid="satellite.alert_banner"
        className="w-full rounded-2xl p-5 flex items-start gap-4 border-2 bg-destructive/8 border-destructive/40"
      >
        <AlertTriangle
          size={28}
          className="text-destructive flex-shrink-0 mt-0.5"
        />
        <div className="min-w-0">
          <p className="font-display font-bold text-base text-destructive leading-snug">
            {cfg.tipHi}
          </p>
          <p className="text-sm text-muted-foreground mt-1">{cfg.tipEn}</p>
          {healthScore === "Poor" && (
            <div className="mt-3 flex flex-wrap gap-2">
              {["🌊 सिंचाई बढ़ाएं", "🌿 खाद डालें", "👨‍🌾 सलाह लें"].map((action) => (
                <span
                  key={action}
                  className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-destructive/15 text-destructive border border-destructive/20"
                >
                  {action}
                </span>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.55 }}
      data-ocid="satellite.success_banner"
      className="w-full rounded-2xl p-5 flex items-start gap-4 border-2 bg-primary/8 border-primary/40"
    >
      <CheckCircle2 size={28} className="text-primary flex-shrink-0 mt-0.5" />
      <div className="min-w-0">
        <p className="font-display font-bold text-base text-primary leading-snug">
          {cfg.tipHi}
        </p>
        <p className="text-sm text-muted-foreground mt-1">{cfg.tipEn}</p>
      </div>
    </motion.div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────

export default function SatellitePage() {
  const { weatherLocation, setWeatherLocation } = useAppStore();
  const [ndviData, setNdviData] = useState<NdviResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usingDefault, setUsingDefault] = useState(false);
  const [locating, setLocating] = useState(false);
  const [lastFetchedAt, setLastFetchedAt] = useState<string | null>(null);
  const initializedRef = useRef(false);

  const loadData = useCallback(
    async (lat: number, lng: number, isDefault: boolean) => {
      setLoading(true);
      setError(null);
      setUsingDefault(isDefault);
      try {
        const result = await fetchSatelliteData(lat, lng);
        setNdviData(result);
        setLastFetchedAt(new Date().toISOString());
      } catch (e) {
        setError(e instanceof Error ? e.message : "डेटा लोड नहीं हो सका।");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const handleLocate = useCallback(() => {
    if (!("geolocation" in navigator)) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setWeatherLocation({ lat, lng });
        setLocating(false);
        void loadData(lat, lng, false);
      },
      () => {
        setLocating(false);
        void loadData(DEFAULT_LAT, DEFAULT_LNG, true);
      },
      { timeout: 10000 },
    );
  }, [setWeatherLocation, loadData]);

  const handleRefresh = useCallback(() => {
    const lat = weatherLocation?.lat ?? DEFAULT_LAT;
    const lng = weatherLocation?.lng ?? DEFAULT_LNG;
    void loadData(lat, lng, !weatherLocation);
  }, [weatherLocation, loadData]);

  // On mount: request GPS, fallback to Delhi
  // loadData and setWeatherLocation are stable (useCallback / zustand setter)
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    if (weatherLocation) {
      void loadData(weatherLocation.lat, weatherLocation.lng, false);
      return;
    }
    if ("geolocation" in navigator) {
      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setWeatherLocation({ lat, lng });
          setLocating(false);
          void loadData(lat, lng, false);
        },
        () => {
          setLocating(false);
          void loadData(DEFAULT_LAT, DEFAULT_LNG, true);
        },
        { timeout: 8000 },
      );
    } else {
      void loadData(DEFAULT_LAT, DEFAULT_LNG, true);
    }
  }, [weatherLocation, loadData, setWeatherLocation]);

  const tiles = ndviData ? buildMetricTiles(ndviData) : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 lg:p-6 space-y-4 max-w-4xl mx-auto"
      data-ocid="satellite.page"
    >
      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
            🛰️ सैटेलाइट फार्म
          </h1>
          <div className="flex items-center gap-2 mt-0.5">
            <p className="text-xs text-muted-foreground">
              Satellite Farm Health Monitor
            </p>
            <UpdatedBadge lastUpdated={lastFetchedAt} isLoading={loading} />
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={handleLocate}
            disabled={locating || loading}
            data-ocid="satellite.locate_button"
            className="min-h-[44px] flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card text-sm font-body text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-smooth active:scale-95 disabled:opacity-60"
          >
            <MapPin
              size={16}
              className={locating ? "animate-pulse text-primary" : ""}
            />
            <span className="hidden sm:inline">अपनी जगह दें</span>
          </button>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading || locating}
            data-ocid="satellite.refresh_button"
            aria-label="Refresh satellite data"
            className="icon-button border border-border bg-card text-muted-foreground hover:text-foreground disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* ── Default location notice ── */}
      {usingDefault && !loading && !locating && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          data-ocid="satellite.default_location_notice"
          className="alert-banner text-xs"
        >
          <MapPin size={14} className="text-primary flex-shrink-0" />
          <span>
            GPS उपलब्ध नहीं — दिल्ली के डेटा दिखाए जा रहे हैं।{" "}
            <button
              type="button"
              onClick={handleLocate}
              className="underline text-primary ml-1"
            >
              अपनी जगह दें
            </button>
          </span>
        </motion.div>
      )}

      {/* ── Locating state ── */}
      {locating && (
        <div
          className="card-elevated p-6 flex items-center gap-4"
          data-ocid="satellite.loading_state"
        >
          <MapPin
            size={24}
            className="animate-pulse text-primary flex-shrink-0"
          />
          <div>
            <p className="font-display font-semibold text-foreground">
              आपकी जगह ढूंढ रहे हैं…
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Detecting your location…
            </p>
          </div>
        </div>
      )}

      {/* ── Loading skeletons ── */}
      {loading && !locating && <LoadingSkeletons />}

      {/* ── Error ── */}
      {!loading && !locating && error && (
        <div
          className="card-elevated p-5 flex items-center gap-3"
          data-ocid="satellite.error_state"
        >
          <AlertTriangle size={22} className="text-destructive flex-shrink-0" />
          <div className="min-w-0">
            <p className="font-body font-medium text-sm text-foreground">
              {error}
            </p>
            <button
              type="button"
              onClick={handleRefresh}
              className="text-xs text-primary hover:underline mt-1"
            >
              फिर कोशिश करें (Try again)
            </button>
          </div>
        </div>
      )}

      {/* ── Farm Health Score Card ── */}
      {!loading && !locating && ndviData && (
        <FarmHealthScoreCard data={ndviData} />
      )}

      {/* ── 2×2 Metric Tiles Grid ── */}
      {!loading && !locating && ndviData && tiles.length > 0 && (
        <div data-ocid="satellite.metrics_grid" className="space-y-2">
          <p className="font-display font-semibold text-sm text-foreground px-1">
            📊 विस्तृत जानकारी / Detailed Metrics
          </p>
          <div className="grid grid-cols-2 gap-4">
            {tiles.map((tile, i) => (
              <MetricTileCard key={tile.labelEn} tile={tile} index={i} />
            ))}
          </div>
        </div>
      )}

      {/* ── Farmer Tip Banner ── */}
      {!loading && !locating && ndviData && (
        <FarmerTipBanner healthScore={ndviData.healthScore} />
      )}

      {/* ── Attribution ── */}
      {!loading && ndviData && (
        <p className="text-[11px] text-muted-foreground/60 text-center pt-1">
          🛰️ Data: {ndviData.source} • Soil: SoilGrids (ISRIC) • Proxied via
          Open-Meteo
        </p>
      )}
    </motion.div>
  );
}
