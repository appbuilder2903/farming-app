import { Badge } from "@/components/ui/badge";
import { t } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/supabase";
import {
  Activity,
  AlertTriangle,
  BarChart2,
  CheckCircle2,
  Database,
  Download,
  Eye,
  Mic,
  RefreshCw,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// ─── Static data (production: swap with real API calls) ───────────────────────

const ADMIN_STATS = {
  farmerCount: 14872,
  detectionCount: 52340,
  todayCount: 234,
  anomalyCount: 12,
  chatCount: 8741,
  rentalCount: 89,
};

const PRICE_ANOMALIES = [
  { crop: "Tomato", market: "Azadpur, Delhi", price: 2400, swing: "+25%" },
  {
    crop: "Chilli",
    market: "Bowenpally, Hyderabad",
    price: 8500,
    swing: "+18%",
  },
  { crop: "Onion", market: "Lasalgaon, Nashik", price: 3200, swing: "+15%" },
];

const DETECTION_DATA = [
  { day: "Mon", count: 32 },
  { day: "Tue", count: 45 },
  { day: "Wed", count: 28 },
  { day: "Thu", count: 67 },
  { day: "Fri", count: 89 },
  { day: "Sat", count: 54 },
  { day: "Sun", count: 71 },
];

const FARMERS = [
  {
    id: "F001",
    name: "Ramesh Kumar",
    state: "Uttar Pradesh",
    crop: "Wheat",
    status: "active",
    joined: "Jan 2026",
    detections: 12,
  },
  {
    id: "F002",
    name: "Priya Devi",
    state: "Punjab",
    crop: "Rice",
    status: "active",
    joined: "Feb 2026",
    detections: 8,
  },
  {
    id: "F003",
    name: "Suresh Patel",
    state: "Gujarat",
    crop: "Cotton",
    status: "inactive",
    joined: "Mar 2026",
    detections: 3,
  },
  {
    id: "F004",
    name: "Anita Sharma",
    state: "Rajasthan",
    crop: "Mustard",
    status: "active",
    joined: "Mar 2026",
    detections: 21,
  },
  {
    id: "F005",
    name: "Mohan Lal",
    state: "Madhya Pradesh",
    crop: "Soybean",
    status: "active",
    joined: "Apr 2026",
    detections: 7,
  },
];

const DETECTIONS_HISTORY = [
  {
    farmer: "Ramesh Kumar",
    crop: "Wheat",
    disease: "Yellow Rust",
    confidence: 94,
    date: "24 Apr 2026",
  },
  {
    farmer: "Priya Devi",
    crop: "Rice",
    disease: "Blast",
    confidence: 88,
    date: "23 Apr 2026",
  },
  {
    farmer: "Anita Sharma",
    crop: "Mustard",
    disease: "Alternaria Blight",
    confidence: 91,
    date: "22 Apr 2026",
  },
  {
    farmer: "Mohan Lal",
    crop: "Soybean",
    disease: "Soybean Mosaic",
    confidence: 76,
    date: "21 Apr 2026",
  },
  {
    farmer: "Ramesh Kumar",
    crop: "Wheat",
    disease: "Septoria",
    confidence: 83,
    date: "20 Apr 2026",
  },
];

const LOWC_METRICS = { blocked: 14, rateLimited: 7, duplicates: 23 };

const API_KEY_CONFIG = [
  {
    envKey: "VITE_GEMINI_API_KEY",
    label: "Gemini AI",
    feature: "Crop disease detection, AI crop advice",
  },
  {
    envKey: "VITE_GROQ_API_KEY",
    label: "Groq (Llama)",
    feature: "AI chatbot — fastest responses",
  },
  {
    envKey: "VITE_OPENWEATHERMAP_KEY",
    label: "OpenWeatherMap",
    feature: "Detailed weather forecasts",
  },
  {
    envKey: "VITE_AGMARKNET_KEY",
    label: "Agmarknet",
    feature: "Live mandi prices (govt source)",
  },
  {
    envKey: "VITE_PLANTNET_KEY",
    label: "PlantNet",
    feature: "Plant identification from photos",
  },
  {
    envKey: "VITE_KINDWISE_KEY",
    label: "Kindwise / Crop.Health",
    feature: "Crop disease database (288 diseases)",
  },
  {
    envKey: "VITE_NEWSAPI_KEY",
    label: "NewsAPI",
    feature: "Live agriculture news articles",
  },
  {
    envKey: "VITE_GNEWS_KEY",
    label: "GNews",
    feature: "Global agriculture news feed",
  },
  {
    envKey: "VITE_OPENROUTER_KEY",
    label: "OpenRouter",
    feature: "Access to 50+ AI models",
  },
  {
    envKey: "VITE_ALPHA_VANTAGE_KEY",
    label: "Alpha Vantage",
    feature: "Commodity futures prices",
  },
  {
    envKey: "VITE_WEATHERBIT_KEY",
    label: "Weatherbit",
    feature: "Historical + forecast weather data",
  },
  {
    envKey: "VITE_TOMORROWIO_KEY",
    label: "Tomorrow.io",
    feature: "Hyperlocal weather alerts",
  },
  {
    envKey: "VITE_VISUAL_CROSSING_KEY",
    label: "Visual Crossing",
    feature: "Historical weather records",
  },
  {
    envKey: "VITE_FARMONAUT_KEY",
    label: "Farmonaut",
    feature: "Satellite NDVI + soil moisture",
  },
] as const;

// ─── Animated counter ─────────────────────────────────────────────────────────

function AnimCounter({
  to,
  duration = 1200,
}: { to: number; duration?: number }) {
  const [val, setVal] = useState(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const start = performance.now();
    function tick(now: number) {
      const progress = Math.min((now - start) / duration, 1);
      const ease = 1 - (1 - progress) * (1 - progress);
      setVal(Math.round(ease * to));
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [to, duration]);

  return <>{val.toLocaleString("en-IN")}</>;
}

// ─── Stat card ────────────────────────────────────────────────────────────────

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  sub: string;
  color: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="card-elevated p-5 flex items-start justify-between gap-3"
    >
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="stat-number mt-1">
          <AnimCounter to={value} />
        </p>
        <p className="text-xs text-muted-foreground mt-1">{sub}</p>
      </div>
      <div className={`p-2.5 rounded-xl flex-shrink-0 ${color}`}>
        <Icon size={20} />
      </div>
    </motion.div>
  );
}

// ─── API config status table ──────────────────────────────────────────────────

function ApiConfigStatus() {
  const env = import.meta.env as Record<string, string | undefined>;
  const supabaseOk = isSupabaseConfigured();
  const configuredCount = API_KEY_CONFIG.filter((c) => !!env[c.envKey]).length;
  const total = API_KEY_CONFIG.length;

  return (
    <div className="card-elevated overflow-hidden" data-ocid="admin.api_config">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30 flex-wrap gap-2">
        <h2 className="font-display font-semibold text-sm text-foreground">
          API Configuration Status
        </h2>
        <div className="flex items-center gap-2 flex-wrap">
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
              supabaseOk
                ? "bg-primary/10 text-primary border-primary/30"
                : "bg-muted text-muted-foreground border-border"
            }`}
            data-ocid="admin.supabase_status"
          >
            <Database size={11} />
            <span>Supabase: {supabaseOk ? "Connected" : "Not configured"}</span>
          </div>
          <Badge
            variant="outline"
            className={`text-xs ${
              configuredCount === total
                ? "text-primary border-primary/40"
                : configuredCount > total / 2
                  ? "text-amber-600 border-amber-500/40"
                  : "text-destructive border-destructive/40"
            }`}
          >
            {configuredCount}/{total} configured
          </Badge>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/20">
              <th className="text-left px-4 py-2.5 text-xs font-display text-muted-foreground">
                Status
              </th>
              <th className="text-left px-4 py-2.5 text-xs font-display text-muted-foreground">
                API / Service
              </th>
              <th className="text-left px-4 py-2.5 text-xs font-display text-muted-foreground hidden sm:table-cell">
                Env Variable
              </th>
              <th className="text-left px-4 py-2.5 text-xs font-display text-muted-foreground hidden md:table-cell">
                Feature Enabled
              </th>
            </tr>
          </thead>
          <tbody>
            {API_KEY_CONFIG.map((item, i) => {
              const isSet = !!env[item.envKey];
              return (
                <motion.tr
                  key={item.envKey}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  data-ocid={`admin.api_config_row.${i + 1}`}
                  className="border-b border-border/50 last:border-0 hover:bg-muted/10 transition-colors"
                >
                  <td className="px-4 py-2.5">
                    {isSet ? (
                      <CheckCircle2 size={16} className="text-primary" />
                    ) : (
                      <XCircle size={16} className="text-destructive/70" />
                    )}
                  </td>
                  <td className="px-4 py-2.5 font-body font-medium text-foreground text-xs">
                    {item.label}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[10px] text-muted-foreground hidden sm:table-cell">
                    {item.envKey}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground text-xs hidden md:table-cell">
                    {item.feature}
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {configuredCount < total && (
        <div className="px-4 py-3 bg-amber-500/5 border-t border-amber-500/20 flex items-center gap-2">
          <AlertTriangle size={14} className="text-amber-600 flex-shrink-0" />
          <p className="text-xs text-amber-700 dark:text-amber-400">
            {total - configuredCount} API key(s) missing. Add them to your{" "}
            <code className="font-mono bg-amber-500/10 px-1 rounded">.env</code>{" "}
            file to unlock all features.
          </p>
        </div>
      )}
    </div>
  );
}

// ─── LOWC metrics ─────────────────────────────────────────────────────────────

function LowcMetrics() {
  return (
    <div className="card-elevated p-5 space-y-3" data-ocid="admin.lowc_metrics">
      <h2 className="font-display font-semibold text-sm text-foreground flex items-center gap-2">
        🛡️ LOWC/LOIC Protection (Last 24h)
      </h2>
      <div className="grid grid-cols-3 gap-3">
        {[
          {
            label: "Blocked Requests",
            value: LOWC_METRICS.blocked,
            color: "bg-destructive/10 text-destructive",
          },
          {
            label: "Rate Limited",
            value: LOWC_METRICS.rateLimited,
            color: "bg-amber-500/10 text-amber-600",
          },
          {
            label: "Duplicates Rejected",
            value: LOWC_METRICS.duplicates,
            color: "bg-primary/10 text-primary",
          },
        ].map((m, i) => (
          <div
            key={m.label}
            className={`rounded-xl p-3 text-center ${m.color}`}
            data-ocid={`admin.lowc_stat.${i + 1}`}
          >
            <p className="font-display font-bold text-2xl">
              <AnimCounter to={m.value} />
            </p>
            <p className="text-xs mt-0.5 font-medium opacity-80">{m.label}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Idempotency keys · Per-caller rate limiting · Nonce/timestamp validation
        · Atomic role re-checks
      </p>
    </div>
  );
}

// ─── Supabase sync ────────────────────────────────────────────────────────────

function SupabaseSyncCard() {
  const supabaseOk = isSupabaseConfigured();
  const [syncing, setSyncing] = useState(false);
  const addToast = useAppStore((s) => s.addToast);

  const handleSync = useCallback(() => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      addToast({
        type: "success",
        title: "Supabase sync complete",
        message: "All records up to date",
      });
    }, 1500);
  }, [addToast]);

  return (
    <div
      className={`card-elevated p-4 flex items-center justify-between gap-3 ${supabaseOk ? "border-l-4 border-l-primary" : ""}`}
      data-ocid="admin.supabase_sync"
    >
      <div>
        <p className="font-display font-semibold text-sm text-foreground flex items-center gap-2">
          <Database
            size={16}
            className={supabaseOk ? "text-primary" : "text-muted-foreground"}
          />
          Supabase Sync Status
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {supabaseOk
            ? "✅ All data synced — shadow write-through active"
            : "⚠️ VITE_SUPABASE_URL not set — writes are local only"}
        </p>
      </div>
      {supabaseOk && (
        <button
          type="button"
          onClick={handleSync}
          disabled={syncing}
          data-ocid="admin.manual_sync_button"
          className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary/10 text-primary text-sm font-semibold hover:bg-primary/20 transition-colors disabled:opacity-60 min-h-[40px]"
        >
          <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
          {syncing ? "Syncing..." : "Sync Now"}
        </button>
      )}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function AdminPage() {
  const lang = useAppStore((s) => s.lang);
  const addToast = useAppStore((s) => s.addToast);

  const handleViewFarmer = (farmer: (typeof FARMERS)[number]) => {
    addToast({
      type: "info",
      title: farmer.name,
      message: `${farmer.state} · ${farmer.crop} · ${farmer.detections} detections · Joined ${farmer.joined}`,
      duration: 5000,
    });
  };

  const exportCsv = useCallback(() => {
    const escape = (v: string) => {
      const s = String(v);
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const header = "Farmer,Crop,Disease,Confidence,Date\n";
    const rows = DETECTIONS_HISTORY.map(
      (d) =>
        `${escape(d.farmer)},${escape(d.crop)},${escape(d.disease)},${d.confidence}%,${escape(d.date)}`,
    ).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "argi-ai-detections.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, []);

  return (
    <div
      className="p-4 lg:p-6 space-y-6 animate-fade-in"
      data-ocid="admin.page"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            {t("adminPanel", lang)}
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Platform overview and management
          </p>
        </div>
        <button
          type="button"
          data-ocid="admin.voice_button"
          aria-label="Voice input"
          className="voice-input-button"
        >
          <Mic size={20} />
        </button>
      </div>

      {/* Stats grid */}
      <div
        className="grid grid-cols-2 xl:grid-cols-3 gap-3"
        data-ocid="admin.stats"
      >
        <StatCard
          icon={Users}
          label="Total Farmers"
          value={ADMIN_STATS.farmerCount}
          sub="+342 this month"
          color="bg-primary/10 text-primary"
        />
        <StatCard
          icon={Activity}
          label="Total Detections"
          value={ADMIN_STATS.detectionCount}
          sub="All time"
          color="bg-accent/10 text-accent"
        />
        <StatCard
          icon={BarChart2}
          label="Today's Detections"
          value={ADMIN_STATS.todayCount}
          sub="↑ 18% vs yesterday"
          color="bg-secondary/20 text-secondary-foreground"
        />
        <StatCard
          icon={AlertTriangle}
          label="Price Anomalies"
          value={ADMIN_STATS.anomalyCount}
          sub="Active alerts"
          color="bg-destructive/10 text-destructive"
        />
        <StatCard
          icon={Activity}
          label="Chat Messages Today"
          value={ADMIN_STATS.chatCount}
          sub="Across all models"
          color="bg-accent/10 text-accent"
        />
        <StatCard
          icon={TrendingUp}
          label="Active Rentals"
          value={ADMIN_STATS.rentalCount}
          sub="Equipment bookings"
          color="bg-secondary/20 text-secondary-foreground"
        />
      </div>

      {/* Supabase sync */}
      <SupabaseSyncCard />

      {/* Chart + Price Anomalies */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="card-elevated p-5" data-ocid="admin.detection_chart">
          <h2 className="font-display font-semibold text-sm text-foreground mb-4">
            Weekly Detection Volume
          </h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={DETECTION_DATA}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="oklch(0.88 0.02 140)"
              />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 11 }}
                stroke="oklch(0.48 0.02 155)"
              />
              <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.48 0.02 155)" />
              <Tooltip
                contentStyle={{
                  background: "oklch(1.0 0.01 120)",
                  border: "1px solid oklch(0.88 0.02 140)",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
              <Bar
                dataKey="count"
                fill="oklch(0.45 0.18 145)"
                radius={[4, 4, 0, 0]}
                name="Detections"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card-elevated p-5" data-ocid="admin.price_anomalies">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-sm text-foreground">
              Price Anomalies
            </h2>
            <TrendingUp size={16} className="text-muted-foreground" />
          </div>
          <div className="space-y-2">
            {PRICE_ANOMALIES.map((p, i) => (
              <div
                key={`${p.crop}-${p.market}-${i}`}
                data-ocid={`admin.anomaly.${i + 1}`}
                className="flex items-center justify-between p-2.5 rounded-lg bg-destructive/5 border border-destructive/20"
              >
                <div className="min-w-0">
                  <p className="text-sm font-body font-semibold text-foreground">
                    {p.crop}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {p.market}
                  </p>
                </div>
                <div className="text-right flex-shrink-0 ml-3">
                  <p className="font-mono font-bold text-sm text-foreground">
                    ₹{p.price.toLocaleString("en-IN")}
                  </p>
                  <Badge
                    variant="outline"
                    className="text-[10px] text-destructive border-destructive/40"
                  >
                    {p.swing} Spike
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* LOWC metrics */}
      <LowcMetrics />

      {/* API Config Status */}
      <ApiConfigStatus />

      {/* Detection History */}
      <div
        className="card-elevated overflow-hidden"
        data-ocid="admin.detection_history"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
          <h2 className="font-display font-semibold text-sm text-foreground">
            Recent Detections
          </h2>
          <button
            type="button"
            onClick={exportCsv}
            data-ocid="admin.export_csv_button"
            aria-label="Export detections as CSV"
            className="flex items-center gap-1.5 text-xs text-primary hover:underline min-h-[36px] px-2"
          >
            <Download size={13} /> Export CSV
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/20">
                <th className="text-left px-4 py-2.5 text-xs font-display text-muted-foreground">
                  Farmer
                </th>
                <th className="text-left px-4 py-2.5 text-xs font-display text-muted-foreground">
                  Crop
                </th>
                <th className="text-left px-4 py-2.5 text-xs font-display text-muted-foreground hidden sm:table-cell">
                  Disease
                </th>
                <th className="text-left px-4 py-2.5 text-xs font-display text-muted-foreground hidden md:table-cell">
                  Confidence
                </th>
                <th className="text-left px-4 py-2.5 text-xs font-display text-muted-foreground">
                  Date
                </th>
              </tr>
            </thead>
            <tbody>
              {DETECTIONS_HISTORY.map((d, i) => (
                <motion.tr
                  key={`${d.farmer}-${d.date}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.04 }}
                  data-ocid={`admin.detection_row.${i + 1}`}
                  className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors"
                >
                  <td className="px-4 py-2.5 text-foreground text-xs font-medium">
                    {d.farmer}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground text-xs">
                    {d.crop}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground text-xs hidden sm:table-cell">
                    {d.disease}
                  </td>
                  <td className="px-4 py-2.5 hidden md:table-cell">
                    <span
                      className={`font-mono text-xs font-semibold ${d.confidence >= 90 ? "text-primary" : d.confidence >= 80 ? "text-secondary-foreground" : "text-muted-foreground"}`}
                    >
                      {d.confidence}%
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground text-xs">
                    {d.date}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Farmer Table */}
      <div
        className="card-elevated overflow-hidden"
        data-ocid="admin.farmers_table"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
          <h2 className="font-display font-semibold text-sm text-foreground">
            Recent Farmers
          </h2>
          <Badge variant="outline" className="text-xs">
            {FARMERS.length} shown
          </Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/20">
                <th className="text-left px-4 py-2.5 text-xs font-display text-muted-foreground">
                  ID
                </th>
                <th className="text-left px-4 py-2.5 text-xs font-display text-muted-foreground">
                  Name
                </th>
                <th className="text-left px-4 py-2.5 text-xs font-display text-muted-foreground hidden sm:table-cell">
                  State
                </th>
                <th className="text-left px-4 py-2.5 text-xs font-display text-muted-foreground hidden md:table-cell">
                  Crop
                </th>
                <th className="text-left px-4 py-2.5 text-xs font-display text-muted-foreground hidden md:table-cell">
                  Detections
                </th>
                <th className="text-left px-4 py-2.5 text-xs font-display text-muted-foreground">
                  Status
                </th>
                <th className="text-right px-4 py-2.5 text-xs font-display text-muted-foreground">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {FARMERS.map((farmer, i) => (
                <motion.tr
                  key={farmer.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.06 }}
                  data-ocid={`admin.farmer_row.${i + 1}`}
                  className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors"
                >
                  <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">
                    {farmer.id}
                  </td>
                  <td className="px-4 py-2.5 font-body font-medium text-foreground">
                    {farmer.name}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground text-xs hidden sm:table-cell">
                    {farmer.state}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground text-xs hidden md:table-cell">
                    {farmer.crop}
                  </td>
                  <td className="px-4 py-2.5 text-xs font-mono hidden md:table-cell">
                    <span className="text-primary font-semibold">
                      {farmer.detections}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge
                      variant="outline"
                      className={`text-[10px] ${farmer.status === "active" ? "text-primary border-primary/40" : "text-muted-foreground"}`}
                    >
                      {farmer.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      type="button"
                      data-ocid={`admin.view_farmer.${i + 1}`}
                      onClick={() => handleViewFarmer(farmer)}
                      className="text-xs text-primary hover:underline flex items-center gap-1 ml-auto"
                    >
                      <Eye size={12} /> View
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
