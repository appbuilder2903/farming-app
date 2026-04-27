import { UpdatedBadge } from "@/components/UpdatedBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { useWeather } from "@/lib/hooks/useWeather";
import { t } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";
import type { HourlyBlock, WeatherDay } from "@/types/weather";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Droplets,
  MapPin,
  RefreshCw,
  Thermometer,
  Wind,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";

// ─── TTS helper ───────────────────────────────────────────────────────────────

function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "hi-IN";
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

// ─── WMO map ──────────────────────────────────────────────────────────────────

const WMO_MAP: Record<number, { emoji: string; desc: string; descHi: string }> =
  {
    0: { emoji: "☀️", desc: "Clear sky", descHi: "साफ आसमान" },
    1: { emoji: "🌤️", desc: "Mainly clear", descHi: "ज्यादातर साफ" },
    2: { emoji: "⛅", desc: "Partly cloudy", descHi: "आंशिक बादल" },
    3: { emoji: "☁️", desc: "Overcast", descHi: "घने बादल" },
    45: { emoji: "🌫️", desc: "Foggy", descHi: "कोहरा" },
    48: { emoji: "🌫️", desc: "Icy fog", descHi: "बर्फीला कोहरा" },
    51: { emoji: "🌦️", desc: "Light Drizzle", descHi: "हल्की बूंदाबांदी" },
    53: { emoji: "🌦️", desc: "Moderate Drizzle", descHi: "मध्यम बूंदाबांदी" },
    55: { emoji: "🌧️", desc: "Heavy Drizzle", descHi: "तेज बूंदाबांदी" },
    61: { emoji: "🌧️", desc: "Rainy", descHi: "बारिश" },
    63: { emoji: "🌧️", desc: "Moderate Rain", descHi: "मध्यम बारिश" },
    65: { emoji: "🌧️", desc: "Heavy Rain", descHi: "भारी बारिश" },
    71: { emoji: "❄️", desc: "Snowy", descHi: "बर्फबारी" },
    73: { emoji: "❄️", desc: "Moderate Snow", descHi: "मध्यम बर्फ" },
    75: { emoji: "❄️", desc: "Heavy Snow", descHi: "भारी बर्फ" },
    80: { emoji: "🌧️", desc: "Showers", descHi: "बौछारें" },
    81: { emoji: "🌧️", desc: "Moderate Showers", descHi: "मध्यम बौछारें" },
    82: { emoji: "⛈️", desc: "Violent Showers", descHi: "तूफानी बौछारें" },
    95: { emoji: "⛈️", desc: "Thunderstorm", descHi: "आंधी-तूफान" },
    96: { emoji: "⛈️", desc: "Thunderstorm + Hail", descHi: "ओलावृष्टि" },
    99: { emoji: "⛈️", desc: "Heavy Thunderstorm", descHi: "भीषण तूफान" },
  };

function getWmo(code: number) {
  return WMO_MAP[code] ?? { emoji: "🌡️", desc: "Unknown", descHi: "अज्ञात" };
}

// ─── Farmer tip ───────────────────────────────────────────────────────────────

function getFarmerTip(daily: WeatherDay[]): {
  emoji: string;
  hi: string;
  en: string;
  bg: string;
} {
  const next3 = daily.slice(0, 3);
  const allClear = next3.every(
    (d) => d.precipitationMm < 2 && d.tempMax < 38 && d.tempMin > 5,
  );
  const heavyRain = next3.some((d) => d.precipitationMm > 20);
  const hotDays = next3.filter((d) => d.tempMax > 38).length >= 2;
  if (heavyRain)
    return {
      emoji: "⛈️",
      hi: "कल बारिश होने वाली है — आज सिंचाई न करें।",
      en: "Heavy rain coming — skip irrigation today",
      bg: "bg-blue-500/10 border-blue-500/40",
    };
  if (allClear)
    return {
      emoji: "🌱",
      hi: "अगले 3 दिन अच्छे हैं — बुआई और खाद के लिए सही समय।",
      en: "Good weather — great time to sow or fertilize",
      bg: "bg-green-500/10 border-green-500/40",
    };
  if (hotDays)
    return {
      emoji: "🌡️",
      hi: "लू की संभावना — सुबह जल्दी सींचें, दोपहर में नहीं।",
      en: "Heat wave likely — irrigate early morning only",
      bg: "bg-orange-500/10 border-orange-500/40",
    };
  return {
    emoji: "🌿",
    hi: "मौसम ठीक है — फसल की नियमित देखभाल जारी रखें।",
    en: "Weather fair — continue regular crop care",
    bg: "bg-primary/8 border-primary/30",
  };
}

function simulateHourlyBlocks(day: WeatherDay): HourlyBlock[] {
  return [
    {
      label: "6:00 AM",
      temp: Math.round((day.tempMin + day.tempMax) / 2 - 3),
      rainProb: day.precipitationMm > 5 ? 60 : 10,
    },
    {
      label: "12:00 PM",
      temp: Math.round((day.tempMin + day.tempMax) / 2 + 4),
      rainProb: day.precipitationMm > 5 ? 70 : 15,
    },
    {
      label: "6:00 PM",
      temp: Math.round((day.tempMin + day.tempMax) / 2 + 2),
      rainProb: day.precipitationMm > 8 ? 80 : 20,
    },
    {
      label: "12:00 AM",
      temp: Math.round((day.tempMin + day.tempMax) / 2 - 4),
      rainProb: day.precipitationMm > 3 ? 40 : 5,
    },
  ];
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function IrrigationBanner({
  shouldSkip,
  reason,
  precipMm,
}: { shouldSkip: boolean; reason: string; precipMm?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      data-ocid="weather.irrigation_alert"
      className={`w-full rounded-2xl p-5 flex items-start gap-4 border-2 ${
        shouldSkip
          ? "bg-primary/8 border-primary/40"
          : "bg-primary/5 border-primary/30"
      }`}
    >
      <span className="text-4xl leading-none flex-shrink-0 mt-0.5">
        {shouldSkip ? "🌧️" : "💧"}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-display font-bold text-base text-foreground leading-tight">
          {shouldSkip
            ? "कल बारिश होने वाली है — आज सिंचाई न करें"
            : "सिंचाई करें — कोई बारिश नहीं"}
        </p>
        <p className="text-xs text-muted-foreground mt-1 leading-snug">
          {reason}
        </p>
        {shouldSkip && precipMm && precipMm > 0 && (
          <div className="mt-2 inline-flex items-center gap-1.5 bg-primary/15 text-primary text-xs font-mono px-3 py-1 rounded-full">
            <Droplets size={12} /> अनुमानित: {precipMm.toFixed(1)} mm
          </div>
        )}
      </div>
    </motion.div>
  );
}

function FrostWarning({ daily }: { daily: WeatherDay[] }) {
  const frostDay = daily.slice(0, 3).find((d) => d.tempMin < 2);
  if (!frostDay) return null;
  const dayName = new Date(`${frostDay.date}T12:00:00`).toLocaleDateString(
    "hi-IN",
    { weekday: "long" },
  );
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      data-ocid="weather.frost_warning"
      className="w-full rounded-2xl p-4 flex items-start gap-4 border-2 bg-destructive/8 border-destructive/40"
    >
      <span className="text-3xl leading-none flex-shrink-0">❄️</span>
      <div className="min-w-0">
        <p className="font-display font-bold text-sm text-destructive leading-tight">
          पाला पड़ने की संभावना — फसल बचाएं
        </p>
        <p className="text-xs text-destructive/70 mt-1">
          {dayName} को न्यूनतम तापमान {frostDay.tempMin}°C — रात को फसल ढकें
        </p>
      </div>
    </motion.div>
  );
}

function DayCard({ day, idx }: { day: WeatherDay; idx: number }) {
  const wmo = getWmo(day.weatherCode);
  const date = new Date(`${day.date}T12:00:00`);
  const label =
    idx === 0
      ? "आज"
      : idx === 1
        ? "कल"
        : date.toLocaleDateString("hi-IN", { weekday: "short" });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.06 }}
      data-ocid={`weather.day.${idx + 1}`}
      className={`flex flex-col items-center gap-2 px-3 py-4 rounded-xl border min-w-[80px] flex-shrink-0 cursor-default select-none ${
        idx === 0
          ? "bg-primary/10 border-primary/30"
          : day.irrigationSkip
            ? "bg-primary/5 border-primary/20 bg-card"
            : "bg-card border-border"
      }`}
    >
      <span className="text-xs font-display font-semibold text-muted-foreground uppercase tracking-wide">
        {label}
      </span>
      <span className="text-3xl leading-none">{wmo.emoji}</span>
      <div className="text-center">
        <p className="font-mono text-sm font-bold text-foreground">
          {day.tempMax}°
        </p>
        <p className="font-mono text-xs text-muted-foreground">
          {day.tempMin}°
        </p>
      </div>
      {day.precipitationMm > 0 ? (
        <div className="flex items-center gap-1">
          <Droplets size={10} className="text-primary" />
          <span className="font-mono text-[10px] text-primary">
            {day.precipitationMm.toFixed(0)}mm
          </span>
        </div>
      ) : (
        <span className="text-[10px] text-muted-foreground/60">—</span>
      )}
      <span
        className={`text-[9px] font-medium px-2 py-0.5 rounded-full ${day.irrigationSkip ? "bg-primary/15 text-primary" : "bg-primary/10 text-primary"}`}
      >
        {day.irrigationSkip ? "🚫💧" : "✅💧"}
      </span>
    </motion.div>
  );
}

function HourlyBreakdown({ day }: { day: WeatherDay }) {
  const [open, setOpen] = useState(false);
  const blocks: HourlyBlock[] =
    day.hourly && day.hourly.length > 0
      ? day.hourly
      : simulateHourlyBlocks(day);

  return (
    <div
      className="card-elevated overflow-hidden"
      data-ocid="weather.hourly_section"
    >
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        data-ocid="weather.hourly_toggle"
        className="w-full flex items-center justify-between px-4 py-3.5 text-left min-h-[48px] hover:bg-muted/30 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <Wind size={16} className="text-muted-foreground" />
          <span className="font-display font-semibold text-sm text-foreground">
            आज का घंटे-वार अनुमान
          </span>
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
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 pt-0 border-t border-border">
              {blocks.map((b, i) => (
                <motion.div
                  key={b.label}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-muted/40 rounded-xl p-3 flex flex-col items-center gap-2"
                >
                  <span className="text-xs font-body text-muted-foreground font-medium">
                    {b.label}
                  </span>
                  <div className="flex items-center gap-1">
                    <Thermometer size={13} className="text-primary" />
                    <span className="font-mono font-bold text-base text-foreground">
                      {b.temp}°
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Droplets size={11} className="text-primary" />
                    <span className="font-mono text-xs text-primary">
                      {b.rainProb}%
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function WeatherPage() {
  const lang = useAppStore((s) => s.lang);
  const { forecast, loading, error, irrigationAlert, refetch } = useWeather();
  const { setWeatherLocation } = useAppStore();
  const [locating, setLocating] = useState(false);
  const [lastFetchedAt, setLastFetchedAt] = useState<string | null>(null);

  const today = forecast?.daily[0];

  // Auto-read weather on load
  useEffect(() => {
    if (!today || !forecast) return;
    setLastFetchedAt(new Date().toISOString());
    const wmo = getWmo(today.weatherCode);
    const tip = getFarmerTip(forecast.daily);
    const text = `आज का मौसम: ${wmo.descHi}। तापमान ${today.tempMax} से ${today.tempMin} डिग्री। ${tip.hi}`;
    const timer = setTimeout(() => speak(text), 1000);
    return () => clearTimeout(timer);
  }, [today, forecast]);

  const handleLocate = useCallback(() => {
    if (!("geolocation" in navigator)) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setWeatherLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        refetch();
        setLocating(false);
      },
      () => {
        refetch();
        setLocating(false);
      },
      { timeout: 10000 },
    );
  }, [setWeatherLocation, refetch]);

  const wmo = today ? getWmo(today.weatherCode) : null;
  const tip = forecast ? getFarmerTip(forecast.daily) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 space-y-5 max-w-4xl mx-auto pb-10"
      data-ocid="weather.page"
    >
      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground flex items-center gap-2">
            🌦️ {t("weather", lang)}
          </h1>
          <UpdatedBadge
            lastUpdated={lastFetchedAt}
            isLoading={loading}
            className="mt-0.5"
          />
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={handleLocate}
            disabled={locating}
            data-ocid="weather.locate_button"
            className="h-12 flex items-center gap-2 px-4 rounded-2xl border border-border bg-card text-sm font-body text-muted-foreground hover:text-foreground transition-colors active:scale-95 disabled:opacity-60"
          >
            <MapPin
              size={16}
              className={locating ? "animate-pulse text-primary" : ""}
            />
            <span className="hidden sm:inline">अपनी जगह दें</span>
          </button>
          <button
            type="button"
            onClick={refetch}
            disabled={loading}
            data-ocid="weather.refresh_button"
            aria-label="Refresh"
            className="w-12 h-12 rounded-2xl border border-border bg-card text-muted-foreground hover:text-foreground flex items-center justify-center disabled:opacity-60 active:scale-95 transition-colors"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* ── Location CTA ── */}
      {!forecast && !loading && !error && (
        <motion.button
          type="button"
          onClick={handleLocate}
          whileTap={{ scale: 0.97 }}
          data-ocid="weather.location_cta"
          className="w-full min-h-[72px] card-elevated flex items-center justify-center gap-4 border-2 border-dashed border-primary/40 hover:border-primary/70 hover:bg-primary/5 transition-smooth"
        >
          <span className="text-4xl">📍</span>
          <div className="text-left">
            <p className="font-display font-bold text-foreground">अपनी जगह दें</p>
            <p className="text-xs text-muted-foreground">
              Share Location to get local forecast
            </p>
          </div>
        </motion.button>
      )}

      {/* ── Loading ── */}
      {loading && (
        <div className="space-y-4" data-ocid="weather.loading_state">
          <div className="card-elevated p-5 flex items-center gap-4">
            <Skeleton className="w-24 h-24 rounded-2xl flex-shrink-0" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-10 w-32" />
            </div>
          </div>
        </div>
      )}

      {/* ── Error ── */}
      {!loading && error && (
        <div
          className="card-elevated p-5 flex items-center gap-3"
          data-ocid="weather.error_state"
        >
          <AlertTriangle size={22} className="text-amber-500 flex-shrink-0" />
          <div>
            <p className="font-body font-medium text-sm text-foreground">
              {error}
            </p>
            <button
              type="button"
              onClick={refetch}
              className="text-xs text-primary hover:underline mt-1"
            >
              फिर कोशिश करें
            </button>
          </div>
        </div>
      )}

      {/* ── TODAY: Giant weather emoji + temp ── */}
      {!loading && today && wmo && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card-elevated p-6 text-center space-y-3"
          data-ocid="weather.today_card"
        >
          <span className="text-[96px] leading-none block drop-shadow-md">
            {wmo.emoji}
          </span>
          <p className="font-display font-bold text-xl text-foreground">
            {wmo.descHi}
          </p>
          <p className="font-mono font-bold text-[5rem] leading-none text-foreground">
            {today.tempMax}°
            <span className="text-2xl text-muted-foreground">C</span>
          </p>
          <div className="flex items-center justify-center gap-4 text-muted-foreground text-base">
            <span>🌡️ Min: {today.tempMin}°C</span>
            {today.precipitationMm > 0 && (
              <span className="flex items-center gap-1 text-primary">
                <Droplets size={16} /> {today.precipitationMm.toFixed(1)} mm
              </span>
            )}
          </div>
          {/* Read aloud button */}
          <button
            type="button"
            onClick={() => {
              if (forecast) {
                const t2 = getFarmerTip(forecast.daily);
                speak(`${wmo.descHi}। तापमान ${today.tempMax} डिग्री। ${t2.hi}`);
              }
            }}
            className="w-full py-4 rounded-2xl bg-blue-500 dark:bg-blue-600 text-white font-bold text-lg flex items-center justify-center gap-2 active:scale-95 transition-all shadow-md"
          >
            🔊 मौसम सुनें
          </button>
        </motion.div>
      )}

      {/* ── Frost warning ── */}
      {!loading && forecast && <FrostWarning daily={forecast.daily} />}

      {/* ── Irrigation alert ── */}
      {!loading && irrigationAlert && (
        <IrrigationBanner
          shouldSkip={irrigationAlert.shouldSkip}
          reason={irrigationAlert.reason}
          precipMm={irrigationAlert.precipitationMm}
        />
      )}

      {/* ── Farmer tip — large colored alert ── */}
      {!loading && forecast && tip && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          data-ocid="weather.farmer_tip"
          className={`rounded-2xl border-2 p-5 flex items-start gap-4 ${tip.bg}`}
        >
          <span className="text-5xl leading-none flex-shrink-0">
            {tip.emoji}
          </span>
          <div className="min-w-0">
            <p className="font-display font-bold text-2xl text-foreground leading-snug">
              {tip.hi}
            </p>
            <p className="text-sm text-muted-foreground mt-2 italic">
              {tip.en}
            </p>
          </div>
        </motion.div>
      )}

      {/* ── 7-day forecast ── */}
      {!loading && forecast && (
        <div data-ocid="weather.forecast_scroll" className="space-y-2">
          <p className="font-display font-semibold text-base text-foreground px-1">
            📅 7 दिनों का पूर्वानुमान
          </p>
          <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth">
            {forecast.daily.map((day, i) => (
              <div key={day.date} className="snap-start">
                <DayCard day={day} idx={i} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Hourly breakdown ── */}
      {!loading && today && <HourlyBreakdown day={today} />}

      <p className="text-[11px] text-muted-foreground/60 text-center pt-1">
        🛰️ Weather: Open-Meteo.com — Free & Open Source
      </p>
    </motion.div>
  );
}
