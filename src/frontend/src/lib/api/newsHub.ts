/**
 * newsHub.ts — Multi-source news fetcher for Argi Ai Live News Hub
 * Sources: PIB RSS, Google News RSS, GNEWS API, NewsAPI, MyGov RSS
 * All fetches are non-blocking: failures return empty arrays gracefully.
 */

export type NewsCategory =
  | "all"
  | "schemes"
  | "weather"
  | "markets"
  | "pest"
  | "general";

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  category: NewsCategory;
  source: string;
  sourceKey: string;
  publishedAt: string; // ISO string
  url?: string;
  imageUrl?: string;
}

const ALLORIGINS = "https://api.allorigins.win/get?url=";

// ─── XML/RSS helpers ──────────────────────────────────────────────────────────

function parseRssXml(xml: string): Array<{
  title: string;
  description: string;
  link: string;
  pubDate: string;
}> {
  const items: ReturnType<typeof parseRssXml> = [];
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, "text/xml");
  const itemEls = doc.querySelectorAll("item");
  for (const el of itemEls) {
    const getText = (tag: string) =>
      el.querySelector(tag)?.textContent?.trim() ?? "";
    items.push({
      title: getText("title"),
      description: getText("description"),
      link: getText("link"),
      pubDate: getText("pubDate"),
    });
  }
  return items;
}

function classifyCategory(title: string, desc: string): NewsCategory {
  const text = `${title} ${desc}`.toLowerCase();
  if (
    /scheme|kisan|pm-kisan|msp|subsid|nabard|loan|credit|enam|ration|welfare|policy|govern|ministry|cabinet|yojna|pradhan|budget/.test(
      text,
    )
  )
    return "schemes";
  if (
    /weather|rain|monsoon|flood|drought|imd|temperature|forecast|cyclone|irrigation|heat wave/.test(
      text,
    )
  )
    return "weather";
  if (
    /mandi|price|market|rate|crop price|wheat|paddy|soybean|commodity|agmarknet|enam|trade|export|import|rupee/.test(
      text,
    )
  )
    return "markets";
  if (
    /pest|insect|disease|blight|fungal|spray|nematode|armyworm|aphid|locust|pathogen|icar|plant health/.test(
      text,
    )
  )
    return "pest";
  return "general";
}

function safeIso(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  } catch {
    /* fall through */
  }
  return new Date().toISOString();
}

// ─── Source: PIB RSS ──────────────────────────────────────────────────────────

async function fetchPIB(): Promise<NewsArticle[]> {
  try {
    const proxyUrl = `${ALLORIGINS}${encodeURIComponent("https://pib.gov.in/RssMain.aspx")}`;
    const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(10000) });
    const json = (await res.json()) as { contents?: string };
    if (!json.contents) return [];
    const items = parseRssXml(json.contents).slice(0, 12);
    return items.map((item, i) => ({
      id: `pib_${i}_${Date.now()}`,
      title: item.title || "PIB Release",
      summary: item.description.replace(/<[^>]+>/g, "").slice(0, 400),
      category: classifyCategory(item.title, item.description),
      source: "PIB Gov",
      sourceKey: "pib",
      publishedAt: safeIso(item.pubDate),
      url: item.link || "https://pib.gov.in",
    }));
  } catch {
    return [];
  }
}

// ─── Source: Google News RSS (via allorigins) ─────────────────────────────────

async function fetchGoogleNews(): Promise<NewsArticle[]> {
  try {
    const rssUrl =
      "https://news.google.com/rss/search?q=agriculture+india+farm&hl=en-IN&gl=IN&ceid=IN:en";
    const proxyUrl = `${ALLORIGINS}${encodeURIComponent(rssUrl)}`;
    const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(10000) });
    const json = (await res.json()) as { contents?: string };
    if (!json.contents) return [];
    const items = parseRssXml(json.contents).slice(0, 10);
    return items.map((item, i) => ({
      id: `gnews_${i}_${Date.now()}`,
      title: item.title || "Agriculture News",
      summary: item.description.replace(/<[^>]+>/g, "").slice(0, 400),
      category: classifyCategory(item.title, item.description),
      source: "Google News",
      sourceKey: "google",
      publishedAt: safeIso(item.pubDate),
      url: item.link || undefined,
    }));
  } catch {
    return [];
  }
}

// ─── Source: MyGov RSS (via allorigins) ───────────────────────────────────────

async function fetchMyGov(): Promise<NewsArticle[]> {
  try {
    const rssUrl = "https://www.mygov.in/feeds/all/rss.xml";
    const proxyUrl = `${ALLORIGINS}${encodeURIComponent(rssUrl)}`;
    const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(10000) });
    const json = (await res.json()) as { contents?: string };
    if (!json.contents) return [];
    const items = parseRssXml(json.contents)
      .filter((item) =>
        /farm|kisan|agri|crop|rural|village|kisaan/i.test(
          `${item.title} ${item.description}`,
        ),
      )
      .slice(0, 8);
    return items.map((item, i) => ({
      id: `mygov_${i}_${Date.now()}`,
      title: item.title || "MyGov Update",
      summary: item.description.replace(/<[^>]+>/g, "").slice(0, 400),
      category: classifyCategory(item.title, item.description),
      source: "MyGov",
      sourceKey: "mygov",
      publishedAt: safeIso(item.pubDate),
      url: item.link || "https://mygov.in",
    }));
  } catch {
    return [];
  }
}

// ─── Source: GNEWS API (key-gated, graceful degrade) ─────────────────────────

async function fetchGNewsApi(): Promise<NewsArticle[]> {
  const key = import.meta.env.VITE_GNEWS_KEY as string | undefined;
  if (!key) return [];
  try {
    const url = `https://gnews.io/api/v4/search?q=agriculture&country=in&lang=en&max=10&apikey=${key}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      articles?: Array<{
        title: string;
        description: string;
        url: string;
        publishedAt: string;
        source: { name: string };
        image?: string;
      }>;
    };
    return (json.articles ?? []).map((a, i) => ({
      id: `gnewsapi_${i}_${Date.now()}`,
      title: a.title,
      summary: a.description?.slice(0, 400) ?? "",
      category: classifyCategory(a.title, a.description ?? ""),
      source: a.source?.name ?? "GNews",
      sourceKey: "gnewsapi",
      publishedAt: safeIso(a.publishedAt),
      url: a.url,
      imageUrl: a.image,
    }));
  } catch {
    return [];
  }
}

// ─── Source: NewsAPI (key-gated, graceful degrade) ────────────────────────────

async function fetchNewsApi(): Promise<NewsArticle[]> {
  const key = import.meta.env.VITE_NEWSAPI_KEY as string | undefined;
  if (!key) return [];
  try {
    const url = `https://newsapi.org/v2/everything?q=farming+india&apiKey=${key}&pageSize=10&sortBy=publishedAt&language=en`;
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      articles?: Array<{
        title: string;
        description: string | null;
        url: string;
        publishedAt: string;
        source: { name: string };
        urlToImage: string | null;
      }>;
    };
    return (json.articles ?? []).map((a, i) => ({
      id: `newsapi_${i}_${Date.now()}`,
      title: a.title,
      summary: (a.description ?? "").slice(0, 400),
      category: classifyCategory(a.title, a.description ?? ""),
      source: a.source?.name ?? "NewsAPI",
      sourceKey: "newsapi",
      publishedAt: safeIso(a.publishedAt),
      url: a.url,
      imageUrl: a.urlToImage ?? undefined,
    }));
  } catch {
    return [];
  }
}

// ─── Cache helpers ────────────────────────────────────────────────────────────

const CACHE_KEY = "argi_news_cache";

interface NewsCache {
  articles: NewsArticle[];
  fetchedAt: number;
}

export function getNewsCache(): NewsCache | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as NewsCache;
  } catch {
    return null;
  }
}

export function saveNewsCache(articles: NewsArticle[]): void {
  try {
    const cache: NewsCache = { articles, fetchedAt: Date.now() };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    /* ignore storage errors */
  }
}

export function cacheAgeLabel(fetchedAt: number): string {
  const minutes = Math.floor((Date.now() - fetchedAt) / 60000);
  if (minutes < 2) return "just now";
  if (minutes < 60) return `${minutes} minutes ago`;
  const hours = Math.floor(minutes / 60);
  if (hours === 1) return "1 hour ago";
  if (hours < 24) return `${hours} hours ago`;
  return `${Math.floor(hours / 24)} days ago`;
}

// ─── Primary fetch: all sources in parallel ───────────────────────────────────

export async function fetchAllNews(): Promise<NewsArticle[]> {
  const [pib, googleNews, myGov, gNewsApi, newsApi] = await Promise.allSettled([
    fetchPIB(),
    fetchGoogleNews(),
    fetchMyGov(),
    fetchGNewsApi(),
    fetchNewsApi(),
  ]);

  const all: NewsArticle[] = [
    ...(pib.status === "fulfilled" ? pib.value : []),
    ...(googleNews.status === "fulfilled" ? googleNews.value : []),
    ...(myGov.status === "fulfilled" ? myGov.value : []),
    ...(gNewsApi.status === "fulfilled" ? gNewsApi.value : []),
    ...(newsApi.status === "fulfilled" ? newsApi.value : []),
  ];

  // Deduplicate by title similarity (first 60 chars)
  const seen = new Set<string>();
  return all.filter((a) => {
    const key = a.title.slice(0, 60).toLowerCase().replace(/\s+/g, " ");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
