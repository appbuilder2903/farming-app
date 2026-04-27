import { UpdatedBadge } from "@/components/UpdatedBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  type NewsArticle,
  type NewsCategory,
  cacheAgeLabel,
  fetchAllNews,
  getNewsCache,
  saveNewsCache,
} from "@/lib/api/newsHub";
import { useAppStore } from "@/lib/store";
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  RefreshCw,
  Search,
  Wifi,
  WifiOff,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES: NewsCategory[] = [
  "all",
  "schemes",
  "weather",
  "markets",
  "pest",
  "general",
];

const CATEGORY_LABEL: Record<NewsCategory, string> = {
  all: "All",
  schemes: "🏛️ Schemes",
  weather: "🌦️ Weather",
  markets: "🌾 Markets",
  pest: "🐛 Pest Alerts",
  general: "📰 General",
};

const CATEGORY_COLORS: Record<string, string> = {
  schemes: "bg-primary/10 text-primary border-primary/30",
  weather: "bg-accent/10 text-accent border-accent/30",
  markets: "bg-secondary/20 text-secondary-foreground border-secondary/30",
  pest: "bg-destructive/10 text-destructive border-destructive/30",
  general: "bg-muted text-muted-foreground border-border",
};

const CATEGORY_EMOJI: Record<string, string> = {
  schemes: "🏛️",
  weather: "🌦️",
  markets: "🌾",
  pest: "🐛",
  general: "📰",
};

const AUTO_REFRESH_MS = 30 * 60 * 1000; // 30 minutes

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function ArticleSkeleton({ i }: { i: number }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: i * 0.06 }}
      className="card-elevated p-4 space-y-3"
    >
      <div className="flex gap-3">
        <div className="skeleton w-8 h-8 rounded-lg flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-3 w-24 rounded" />
          <div className="skeleton h-4 w-full rounded" />
          <div className="skeleton h-4 w-3/4 rounded" />
        </div>
      </div>
    </motion.div>
  );
}

// ─── Article Card ─────────────────────────────────────────────────────────────

interface ArticleCardProps {
  article: NewsArticle;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
}

function ArticleCard({
  article,
  index,
  isExpanded,
  onToggle,
}: ArticleCardProps) {
  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ delay: index * 0.04 }}
      data-ocid={`news.article.${index + 1}`}
      className="card-elevated overflow-hidden"
    >
      <button
        type="button"
        className="w-full p-4 cursor-pointer hover:bg-muted/20 transition-colors text-left"
        onClick={onToggle}
        data-ocid={`news.expand_button.${index + 1}`}
        aria-expanded={isExpanded}
      >
        <div className="flex items-start gap-3">
          <span className="text-xl flex-shrink-0 mt-0.5">
            {CATEGORY_EMOJI[article.category]}
          </span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <Badge
                variant="outline"
                className={`text-[10px] capitalize ${CATEGORY_COLORS[article.category]}`}
              >
                {article.category}
              </Badge>
              <span className="text-xs text-muted-foreground flex-shrink-0">
                {article.source}
              </span>
              <span className="text-xs text-muted-foreground flex-shrink-0">
                · {formatDate(article.publishedAt)}
              </span>
            </div>
            <p className="font-display font-semibold text-sm text-foreground leading-snug line-clamp-2">
              {article.title}
            </p>
            {!isExpanded && article.summary && (
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                {article.summary}
              </p>
            )}
          </div>
          {isExpanded ? (
            <ChevronUp
              size={18}
              className="text-muted-foreground flex-shrink-0 mt-1"
            />
          ) : (
            <ChevronDown
              size={18}
              className="text-muted-foreground flex-shrink-0 mt-1"
            />
          )}
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            key="expand"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-0 ml-9 border-t border-border">
              {article.imageUrl && (
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  className="w-full h-36 object-cover rounded-lg mt-3 mb-3"
                  loading="lazy"
                />
              )}
              <p className="text-sm text-muted-foreground leading-relaxed pt-3">
                {article.summary || "No summary available for this article."}
              </p>
              {article.url && (
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-ocid={`news.read_more.${index + 1}`}
                  className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline mt-3"
                >
                  Read full article <ExternalLink size={13} />
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function NewsPage() {
  useAppStore((s) => s.lang); // subscribe for reactivity
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [cacheInfo, setCacheInfo] = useState<{ fetchedAt: number } | null>(
    null,
  );
  const [usingCache, setUsingCache] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<NewsCategory>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loadNews = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setUsingCache(false);

    try {
      const fresh = await fetchAllNews();

      if (fresh.length > 0) {
        // Sort by date desc
        fresh.sort(
          (a, b) =>
            new Date(b.publishedAt).getTime() -
            new Date(a.publishedAt).getTime(),
        );
        setArticles(fresh);
        saveNewsCache(fresh);
        setCacheInfo({ fetchedAt: Date.now() });
        setIsOnline(true);
        setUsingCache(false);
      } else {
        throw new Error("No articles fetched");
      }
    } catch {
      // Fall back to cache
      const cache = getNewsCache();
      if (cache && cache.articles.length > 0) {
        setArticles(cache.articles);
        setCacheInfo({ fetchedAt: cache.fetchedAt });
        setUsingCache(true);
      }
      setIsOnline(false);
    } finally {
      setLoading(false);
    }

    if (forceRefresh) {
      // do nothing extra
    }
  }, []);

  // Initial load + auto-refresh
  useEffect(() => {
    // Immediately show cache while fetching
    const cache = getNewsCache();
    if (cache && cache.articles.length > 0) {
      setArticles(cache.articles);
      setCacheInfo({ fetchedAt: cache.fetchedAt });
      setUsingCache(true);
    }

    loadNews();

    timerRef.current = setInterval(() => {
      loadNews();
    }, AUTO_REFRESH_MS);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [loadNews]);

  const filtered = articles.filter((a) => {
    const matchCat = category === "all" || a.category === category;
    const q = search.toLowerCase();
    const matchSearch =
      q === "" ||
      a.title.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q) ||
      a.source.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="p-4 lg:p-6 space-y-5 max-w-4xl"
      data-ocid="news.page"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-foreground">
              समाचार / Live News Hub
            </h1>
            {/* Live indicator */}
            <span
              className="relative flex h-2.5 w-2.5 mt-0.5"
              aria-label="Live"
            >
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
          </div>
          <div className="flex items-center gap-3 mt-0.5">
            <p className="text-muted-foreground text-sm">
              Agriculture news, government schemes &amp; alerts — auto-refreshes
              every 30 min
            </p>
            <UpdatedBadge
              lastUpdated={
                cacheInfo ? new Date(cacheInfo.fetchedAt).toISOString() : null
              }
              isLoading={loading}
            />
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          className="flex-shrink-0 gap-1.5"
          onClick={() => loadNews(true)}
          disabled={loading}
          data-ocid="news.refresh_button"
          aria-label="Refresh news"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          {loading ? "Fetching…" : "Refresh"}
        </Button>
      </div>

      {/* Cache / offline banner */}
      <AnimatePresence>
        {usingCache && cacheInfo && (
          <motion.div
            key="cache-banner"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            data-ocid="news.cache_banner"
          >
            <div className="alert-banner gap-2 bg-secondary/10 border-secondary">
              {isOnline ? (
                <Wifi
                  size={16}
                  className="flex-shrink-0 text-secondary-foreground"
                />
              ) : (
                <WifiOff
                  size={16}
                  className="flex-shrink-0 text-secondary-foreground"
                />
              )}
              <span className="text-secondary-foreground">
                Showing news from{" "}
                <strong>{cacheAgeLabel(cacheInfo.fetchedAt)}</strong>
                {!isOnline && " · Live fetch failed — check connection"}
              </span>
            </div>
          </motion.div>
        )}

        {!isOnline && !usingCache && !loading && (
          <motion.div
            key="offline-banner"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="alert-banner bg-destructive/10 border-destructive"
            data-ocid="news.error_state"
          >
            <AlertCircle size={16} className="flex-shrink-0 text-destructive" />
            <span className="text-destructive">
              Could not fetch live news. Check your internet connection.
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search */}
      <div className="relative">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
        />
        <input
          type="search"
          placeholder="Search news, schemes, crops…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          data-ocid="news.search_input"
          className="w-full pl-10 pr-3 h-12 text-sm bg-card border border-input rounded-xl outline-none focus:ring-2 focus:ring-ring text-foreground placeholder:text-muted-foreground"
          aria-label="Search news"
        />
      </div>

      {/* Category filter chips — horizontal scroll on mobile */}
      <div
        className="flex gap-2 overflow-x-auto pb-1 scrollbar-none"
        data-ocid="news.category_tabs"
        role="tablist"
        aria-label="Filter by category"
      >
        {CATEGORIES.map((cat) => (
          <button
            type="button"
            key={cat}
            role="tab"
            aria-selected={category === cat}
            onClick={() => setCategory(cat)}
            data-ocid={`news.filter.${cat}`}
            className={`px-3 min-h-[44px] rounded-xl text-sm font-body transition-smooth flex-shrink-0 flex items-center gap-1.5 ${
              category === cat
                ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                : "bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            {CATEGORY_LABEL[cat]}
          </button>
        ))}
      </div>

      {/* Article count */}
      {!loading && (
        <p className="text-xs text-muted-foreground">
          {filtered.length} article{filtered.length !== 1 ? "s" : ""}{" "}
          {category !== "all" ? `in ${category}` : ""}
          {search ? ` matching "${search}"` : ""}
        </p>
      )}

      {/* Articles grid */}
      {loading && articles.length === 0 ? (
        <div
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3"
          data-ocid="news.loading_state"
          aria-busy="true"
          aria-label="Loading articles"
        >
          {(["sk1", "sk2", "sk3", "sk4", "sk5", "sk6"] as const).map(
            (sk, i) => (
              <ArticleSkeleton key={sk} i={i} />
            ),
          )}
        </div>
      ) : (
        <div
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3"
          data-ocid="news.articles_list"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((article, i) => (
              <ArticleCard
                key={article.id}
                article={article}
                index={i}
                isExpanded={expanded === article.id}
                onToggle={() =>
                  setExpanded(expanded === article.id ? null : article.id)
                }
              />
            ))}
          </AnimatePresence>

          {filtered.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full card-elevated p-10 text-center"
              data-ocid="news.empty_state"
            >
              <p className="text-4xl mb-3">📭</p>
              <p className="font-display font-semibold text-lg text-foreground">
                No articles found
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Try a different category or search term
              </p>
              {(category !== "all" || search) && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-3"
                  onClick={() => {
                    setCategory("all");
                    setSearch("");
                  }}
                  data-ocid="news.clear_filter_button"
                >
                  Clear filters
                </Button>
              )}
            </motion.div>
          )}
        </div>
      )}
    </motion.div>
  );
}
