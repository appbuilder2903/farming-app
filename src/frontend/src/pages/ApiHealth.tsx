import { createActor } from "@/backend";
import type { ApiHealthReport } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  type ApiHealthSummary,
  buildApiHealthEntries,
  getCacheLabel,
  groupEntriesByCategory,
} from "@/lib/api/apiHealthService";
import { useAppStore } from "@/lib/store";
import { CATEGORY_LABELS } from "@/types/apiHealth";
import type { ApiCategory, ApiHealthEntry, ApiStatus } from "@/types/apiHealth";
import { useActor } from "@/lib/icp";
import {
  AlertCircle,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  Database,
  HelpCircle,
  RefreshCw,
  RotateCcw,
  XCircle,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

// ─── Status helpers ──────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<
  ApiStatus,
  { label: string; labelHi: string; color: string; Icon: typeof CheckCircle }
> = {
  active: {
    label: "Active",
    labelHi: "सक्रिय",
    color: "text-emerald-500",
    Icon: CheckCircle,
  },
  degraded: {
    label: "Degraded",
    labelHi: "धीमा",
    color: "text-amber-500",
    Icon: AlertCircle,
  },
  inactive: {
    label: "Inactive",
    labelHi: "बंद",
    color: "text-destructive",
    Icon: XCircle,
  },
  unknown: {
    label: "Unknown",
    labelHi: "अज्ञात",
    color: "text-muted-foreground",
    Icon: HelpCircle,
  },
};

// ─── Sub-components ──────────────────────────────────────────────────────────

function StatBox({
  value,
  label,
  colorClass,
}: { value: number; label: string; colorClass: string }) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl px-5 py-3 border ${colorClass}`}
    >
      <span className="text-2xl font-bold font-display">{value}</span>
      <span className="text-xs mt-0.5 font-medium opacity-80">{label}</span>
    </div>
  );
}

function ApiRowSkeleton() {
  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-border last:border-0">
      <Skeleton className="h-3 w-3 rounded-full shrink-0" />
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-5 w-20 rounded-full" />
      <div className="ml-auto flex gap-4">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-14" />
      </div>
    </div>
  );
}

function DetailPanel({
  entry,
  onClose,
}: { entry: ApiHealthEntry; onClose: () => void }) {
  const { Icon, label, color } = STATUS_CONFIG[entry.status];
  return (
    <div
      data-ocid="api_health.detail_panel"
      className="bg-muted/40 border-t border-border px-5 py-4 text-sm animate-in slide-in-from-top-1 duration-200"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2 flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Icon className={`h-4 w-4 shrink-0 ${color}`} />
            <span className="font-semibold text-foreground">{label}</span>
            {entry.responseTimeMs && (
              <span className="ml-auto text-muted-foreground flex items-center gap-1">
                <Zap className="h-3 w-3" />
                {entry.responseTimeMs} ms avg
              </span>
            )}
          </div>
          <p className="text-muted-foreground leading-relaxed">
            {entry.description}
          </p>
          <p className="text-muted-foreground text-xs leading-relaxed">
            {entry.descriptionHi}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="bg-card rounded-lg p-3 border border-border">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                Used In
              </p>
              <ul className="space-y-0.5">
                {entry.usedIn.map((page) => (
                  <li key={page} className="text-foreground text-xs">
                    {page}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-card rounded-lg p-3 border border-border">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                If Offline
              </p>
              <p className="text-foreground text-xs leading-relaxed">
                {entry.fallback}
              </p>
            </div>
            <div className="bg-card rounded-lg p-3 border border-border">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                Source
              </p>
              <p className="text-foreground text-xs break-all">
                {entry.baseUrl}
              </p>
              {entry.envKey && (
                <p className="text-muted-foreground text-xs mt-1">
                  Key: <code className="font-mono">{entry.envKey}</code>
                </p>
              )}
            </div>
          </div>
        </div>
        <button
          data-ocid="api_health.detail_close_button"
          onClick={onClose}
          type="button"
          className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Close detail"
        >
          <ChevronUp className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function ApiRow({
  entry,
  index,
  expanded,
  onToggle,
}: {
  entry: ApiHealthEntry;
  index: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  const { Icon, color } = STATUS_CONFIG[entry.status];
  const cacheLabel = getCacheLabel(entry.cacheAgeHours);

  return (
    <div
      data-ocid={`api_health.item.${index + 1}`}
      className="border-b border-border last:border-0"
    >
      <button
        type="button"
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors text-left group min-h-[44px]"
        onClick={onToggle}
        aria-expanded={expanded}
      >
        <Icon className={`h-4 w-4 shrink-0 ${color}`} aria-hidden />
        <span className="font-medium text-foreground text-sm flex-1 min-w-0 truncate">
          {entry.name}
        </span>

        <div className="hidden sm:flex items-center gap-3 shrink-0">
          {entry.responseTimeMs && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Zap className="h-3 w-3" />
              {entry.responseTimeMs} ms
            </span>
          )}
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {cacheLabel}
          </span>
        </div>

        {expanded ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
        )}
      </button>

      {expanded && <DetailPanel entry={entry} onClose={onToggle} />}
    </div>
  );
}

function CategorySection({
  category,
  entries,
  expandedId,
  onToggle,
  startIndex,
}: {
  category: ApiCategory;
  entries: ApiHealthEntry[];
  expandedId: string | null;
  onToggle: (id: string) => void;
  startIndex: number;
}) {
  const meta = CATEGORY_LABELS[category];
  const activeCount = entries.filter((e) => e.status === "active").length;

  return (
    <section
      data-ocid={`api_health.${category}.section`}
      className="bg-card rounded-2xl border border-border overflow-hidden"
    >
      <div className="flex items-center justify-between px-5 py-3 bg-muted/30 border-b border-border">
        <div className="flex items-center gap-2">
          <span className="text-lg">{meta.icon}</span>
          <div>
            <h2 className="font-semibold text-foreground text-sm">
              {meta.label}
            </h2>
            <p className="text-xs text-muted-foreground">{meta.labelHi}</p>
          </div>
        </div>
        <Badge
          variant={
            activeCount === entries.length
              ? "default"
              : activeCount === 0
                ? "destructive"
                : "secondary"
          }
          className="text-xs"
        >
          {activeCount}/{entries.length} active
        </Badge>
      </div>

      <div>
        {entries.map((entry, i) => (
          <ApiRow
            key={entry.id}
            entry={entry}
            index={startIndex + i}
            expanded={expandedId === entry.id}
            onToggle={() => onToggle(entry.id)}
          />
        ))}
      </div>
    </section>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────

export default function ApiHealthPage() {
  const { role } = useAppStore();
  const { actor } = useActor(createActor);

  const [summary, setSummary] = useState<ApiHealthSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());
  const [resetting, setResetting] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchHealth = useCallback(async () => {
    let report: ApiHealthReport | null = null;

    if (actor) {
      try {
        report = await actor.getApiHealthReport();
      } catch {
        // graceful degradation — derive status from env keys only
      }
    }

    const result = buildApiHealthEntries(report);
    setSummary(result);
    setLastRefreshed(new Date());
    setLoading(false);
  }, [actor]);

  useEffect(() => {
    setLoading(true);
    void fetchHealth();

    intervalRef.current = setInterval(() => {
      void fetchHealth();
    }, 60_000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchHealth]);

  const handleRefresh = () => {
    setLoading(true);
    void fetchHealth();
  };

  const handleReset = async () => {
    if (!actor) return;
    setResetting(true);
    try {
      await actor.resetApiStats();
      await fetchHealth();
    } catch {
      /* ignore */
    } finally {
      setResetting(false);
    }
  };

  const toggleExpanded = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const grouped = summary ? groupEntriesByCategory(summary.entries) : null;
  const categoryOrder: ApiCategory[] = [
    "weather",
    "crop_disease",
    "mandi_prices",
    "satellite_soil",
    "news_schemes",
    "maps_location",
    "ai_models",
    "crop_advisory",
  ];

  // Calculate start indices for deterministic data-ocid
  const categoryStartIndices: Partial<Record<ApiCategory, number>> = {};
  let idx = 0;
  for (const cat of categoryOrder) {
    categoryStartIndices[cat] = idx;
    idx += grouped?.get(cat)?.length ?? 0;
  }

  return (
    <div className="page-enter min-h-screen bg-background">
      {/* ── Header ── */}
      <div className="bg-card border-b border-border px-6 py-5 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Database className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-display text-foreground leading-tight">
                Data Sources
                <span className="text-muted-foreground font-normal text-base ml-2">
                  / डेटा स्रोत
                </span>
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Live status of all connected information services
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground hidden sm:block">
              Updated{" "}
              {lastRefreshed.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
            <Button
              data-ocid="api_health.refresh_button"
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={loading}
              className="gap-2"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* ── Summary bar ── */}
        {loading && !summary ? (
          <div className="flex gap-3 flex-wrap">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-16 w-28 rounded-xl" />
            ))}
          </div>
        ) : summary ? (
          <div
            data-ocid="api_health.summary_bar"
            className="flex gap-3 flex-wrap cascade-in"
          >
            <StatBox
              value={summary.activeCount}
              label="Active / सक्रिय"
              colorClass="bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400"
            />
            <StatBox
              value={summary.degradedCount}
              label="Degraded / धीमा"
              colorClass="bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-400"
            />
            <StatBox
              value={summary.inactiveCount}
              label="Inactive / बंद"
              colorClass="bg-destructive/10 border-destructive/30 text-destructive"
            />
            <StatBox
              value={summary.totalCount}
              label="Total / कुल"
              colorClass="bg-muted border-border text-foreground"
            />
          </div>
        ) : null}

        {/* ── Offline banner ── */}
        {summary && summary.inactiveCount > 0 && (
          <div
            data-ocid="api_health.inactive_notice"
            className="bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3 text-sm text-amber-700 dark:text-amber-400 flex items-center gap-2"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              {summary.inactiveCount} source
              {summary.inactiveCount > 1 ? "s are" : " is"} offline — the app
              will use cached data and fallback sources automatically.
            </span>
          </div>
        )}

        {/* ── Category sections ── */}
        <div className="space-y-4">
          {loading && !summary
            ? ["cat-skel-1", "cat-skel-2", "cat-skel-3"].map((sk) => (
                <div
                  key={sk}
                  className="bg-card rounded-2xl border border-border overflow-hidden"
                >
                  <div className="px-5 py-3 bg-muted/30 border-b border-border">
                    <Skeleton className="h-5 w-36" />
                  </div>
                  {["row-a", "row-b", "row-c", "row-d"].map((rk) => (
                    <ApiRowSkeleton key={rk} />
                  ))}
                </div>
              ))
            : grouped &&
              categoryOrder.map((cat) => {
                const entries = grouped.get(cat);
                if (!entries?.length) return null;
                return (
                  <CategorySection
                    key={cat}
                    category={cat}
                    entries={entries}
                    expandedId={expandedId}
                    onToggle={toggleExpanded}
                    startIndex={categoryStartIndices[cat] ?? 0}
                  />
                );
              })}
        </div>

        {/* ── Admin reset ── */}
        {role === "admin" && (
          <div
            data-ocid="api_health.admin_section"
            className="bg-card rounded-2xl border border-border p-5 flex items-center justify-between gap-4"
          >
            <div>
              <p className="font-semibold text-foreground text-sm">
                Reset Statistics
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Clear all tracked response times and error counts from the
                backend
              </p>
            </div>
            <Button
              data-ocid="api_health.reset_stats_button"
              variant="destructive"
              size="sm"
              onClick={() => void handleReset()}
              disabled={resetting || !actor}
              className="gap-2 shrink-0"
            >
              <RotateCcw
                className={`h-4 w-4 ${resetting ? "animate-spin" : ""}`}
              />
              {resetting ? "Resetting…" : "Reset Stats"}
            </Button>
          </div>
        )}

        {/* ── Footer note ── */}
        <p className="text-center text-xs text-muted-foreground pb-4">
          Auto-refreshes every 60 seconds · Tap any row to see details · App
          works offline using cached data
        </p>
      </div>
    </div>
  );
}
