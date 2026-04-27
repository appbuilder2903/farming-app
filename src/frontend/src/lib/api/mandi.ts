// ── mandi.ts — Multi-source mandi price aggregator ───────────────────────────
// Sources: (1) Agmarknet/data.gov.in, (2) eNAM, (3) World Bank, (4) World Bank Food Index,
//          (5) Alpha Vantage (env key), (6) Open Data India fallback

import { withLoicProtection } from "@/lib/lowcProtection";

export type MandiPriceSource =
  | "agmarknet"
  | "enam"
  | "worldbank"
  | "worldbank-food"
  | "alphavantage"
  | "opendataindia";

export interface MandiPrice {
  commodity: string;
  market: string;
  state: string;
  district: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  arrivalDate: string;
  unit: string;
  source: MandiPriceSource;
}

interface RawRecord {
  commodity?: string;
  market?: string;
  state?: string;
  district?: string;
  min_price?: string;
  max_price?: string;
  modal_price?: string;
  arrival_date?: string;
  [key: string]: string | undefined;
}

interface EnamTradeRecord {
  commodity_name?: string;
  commodity?: string;
  market_name?: string;
  market?: string;
  state_name?: string;
  state?: string;
  district_name?: string;
  district?: string;
  min_price?: string | number;
  max_price?: string | number;
  modal_price?: string | number;
  trade_date?: string;
  arrival_date?: string;
}

// ── Config ────────────────────────────────────────────────────────────────────
const DEMO_KEY = "579b464db66ec23bdd000001cdd3946e11ce4184335873ac3c23d69f";
const API_KEY =
  import.meta.env.VITE_AGMARKNET_KEY ||
  (typeof window !== "undefined" &&
    localStorage.getItem("AGMARKNET_API_KEY")) ||
  DEMO_KEY;
const ALPHA_VANTAGE_KEY = import.meta.env.VITE_ALPHA_VANTAGE_KEY || null;
const RESOURCE_ID = "9ef84268-d588-465a-a308-a864a43d0070";

const CACHE_KEY = "argi_mandi_cache";
const LAST_FETCH_KEY = "argi_mandi_last_fetch";
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

// ── Transform helpers ─────────────────────────────────────────────────────────
const parseNum = (v: string | number | undefined) => {
  const n = Number.parseFloat(String(v ?? "0").replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};

export function transformRecord(record: RawRecord): MandiPrice {
  return {
    commodity: record.commodity ?? record.Commodity ?? "Unknown",
    market: record.market ?? record.Market ?? "Unknown",
    state: record.state ?? record.State ?? "Unknown",
    district: record.district ?? record.District ?? "Unknown",
    minPrice: parseNum(record.min_price ?? record["Min Price"]),
    maxPrice: parseNum(record.max_price ?? record["Max Price"]),
    modalPrice: parseNum(record.modal_price ?? record["Modal Price"]),
    arrivalDate: record.arrival_date ?? record["Arrival Date"] ?? "",
    unit: "₹/quintal",
    source: "agmarknet",
  };
}

// ── Cache helpers ─────────────────────────────────────────────────────────────
interface CacheEntry {
  prices: MandiPrice[];
  fetchedAt: number;
  key: string;
}

function getCached(cacheKey: string): MandiPrice[] | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const entry = JSON.parse(raw) as CacheEntry;
    if (entry.key !== cacheKey) return null;
    if (Date.now() - entry.fetchedAt > CACHE_TTL_MS) return null;
    return entry.prices;
  } catch {
    return null;
  }
}

function setCached(cacheKey: string, prices: MandiPrice[]) {
  try {
    const entry: CacheEntry = { prices, fetchedAt: Date.now(), key: cacheKey };
    localStorage.setItem(CACHE_KEY, JSON.stringify(entry));
    localStorage.setItem(LAST_FETCH_KEY, String(Date.now()));
  } catch {
    // storage full — ignore
  }
}

export function getLastFetchTimestamp(): number | null {
  try {
    const v = localStorage.getItem(LAST_FETCH_KEY);
    return v ? Number(v) : null;
  } catch {
    return null;
  }
}

/** Returns human-readable "Updated X minutes/hours ago" label */
export function getUpdatedLabel(): string | null {
  const ts = getLastFetchTimestamp();
  if (!ts) return null;
  const diffMs = Date.now() - ts;
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1) return "Updated just now";
  if (diffMin < 60)
    return `Updated ${diffMin} minute${diffMin > 1 ? "s" : ""} ago`;
  const diffHr = Math.floor(diffMin / 60);
  return `Updated ${diffHr} hour${diffHr > 1 ? "s" : ""} ago`;
}

// ── Source 1: Agmarknet / data.gov.in ────────────────────────────────────────
export async function fetchMandiPrices(
  commodity?: string,
  state?: string,
): Promise<MandiPrice[]> {
  const cacheKey = `agmarknet_${commodity ?? ""}_${state ?? ""}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const params = new URLSearchParams({
    "api-key": API_KEY,
    format: "json",
    limit: "100",
  });
  if (commodity) params.set("filters[commodity]", commodity);
  if (state) params.set("filters[state]", state);

  try {
    const res = await withLoicProtection("mandi", () =>
      fetch(
        `https://api.data.gov.in/resource/${RESOURCE_ID}?${params.toString()}`,
        { signal: AbortSignal.timeout(15000) },
      ),
    );
    if (!res) {
      console.warn("Mandi request blocked by rate limiter.");
      return [];
    }
    if (!res.ok) throw new Error(`Mandi API ${res.status}`);
    const json = await res.json();
    const records: RawRecord[] = json.records ?? json.data ?? [];
    const prices = records.map(transformRecord).filter((p) => p.modalPrice > 0);
    if (prices.length > 0) setCached(cacheKey, prices);
    return prices;
  } catch (err) {
    console.warn("Agmarknet API failed, using stale cache:", err);
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const entry = JSON.parse(raw) as CacheEntry;
        if (entry.prices.length > 0) return entry.prices;
      }
    } catch {
      // ignore
    }
    return [];
  }
}

// ── Source 2: eNAM ────────────────────────────────────────────────────────────
export async function fetchEnamPrices(
  commodity?: string,
): Promise<MandiPrice[]> {
  try {
    const params = new URLSearchParams({
      commodity_name: commodity ?? "",
      language: "en",
    });
    const res = await fetch(
      `https://enam.gov.in/web/Ajax_ctrl/trade_data_list?${params.toString()}`,
      { signal: AbortSignal.timeout(12000) },
    );
    if (!res.ok) throw new Error(`eNAM API ${res.status}`);
    const json = await res.json();
    const records: EnamTradeRecord[] = json.data ?? json.records ?? [];
    return records
      .map(
        (r): MandiPrice => ({
          commodity: r.commodity_name ?? r.commodity ?? "Unknown",
          market: r.market_name ?? r.market ?? "Unknown",
          state: r.state_name ?? r.state ?? "Unknown",
          district: r.district_name ?? r.district ?? "Unknown",
          minPrice: parseNum(r.min_price),
          maxPrice: parseNum(r.max_price),
          modalPrice: parseNum(r.modal_price),
          arrivalDate: r.trade_date ?? r.arrival_date ?? "",
          unit: "₹/quintal",
          source: "enam",
        }),
      )
      .filter((p) => p.modalPrice > 0);
  } catch (err) {
    console.warn("eNAM API failed:", err);
    return [];
  }
}

// ── Source 3: World Bank commodity price context ──────────────────────────────
export interface WorldBankCommodityPrice {
  commodity: string;
  price: number;
  date: string;
  unit: string;
}

export async function fetchWorldBankCommodity(): Promise<
  WorldBankCommodityPrice[]
> {
  try {
    const res = await fetch(
      "https://api.worldbank.org/v2/en/indicator/PCOM-IX?format=json&mrv=5",
      { signal: AbortSignal.timeout(12000) },
    );
    if (!res.ok) throw new Error(`WorldBank API ${res.status}`);
    const json = await res.json();
    const dataArray = Array.isArray(json) && json.length > 1 ? json[1] : [];
    if (!Array.isArray(dataArray)) return [];
    return (
      dataArray as Array<{
        indicator?: { value?: string };
        value?: number | null;
        date?: string;
      }>
    )
      .filter((item) => item.value !== null && item.value !== undefined)
      .slice(0, 10)
      .map((item) => ({
        commodity: item.indicator?.value ?? "Global Commodity Index",
        price: item.value ?? 0,
        date: item.date ?? "",
        unit: "Index",
      }));
  } catch (err) {
    console.warn("WorldBank API failed:", err);
    return [];
  }
}

// ── Source 4: World Bank Food Price Index ─────────────────────────────────────
export async function fetchWorldBankFoodIndex(): Promise<
  WorldBankCommodityPrice[]
> {
  try {
    const res = await fetch(
      "https://api.worldbank.org/v2/countries/all/indicators/AG.PRD.FOOD.XD?format=json&per_page=5",
      { signal: AbortSignal.timeout(12000) },
    );
    if (!res.ok) throw new Error(`WorldBank Food ${res.status}`);
    const json = await res.json();
    const dataArray = Array.isArray(json) && json.length > 1 ? json[1] : [];
    if (!Array.isArray(dataArray)) return [];
    return (
      dataArray as Array<{
        country?: { value?: string };
        value?: number | null;
        date?: string;
      }>
    )
      .filter((item) => item.value !== null && item.value !== undefined)
      .slice(0, 5)
      .map((item) => ({
        commodity: `Food Production Index (${item.country?.value ?? "Global"})`,
        price: item.value ?? 0,
        date: item.date ?? "",
        unit: "Index",
      }));
  } catch (err) {
    console.warn("WorldBank Food Index failed:", err);
    return [];
  }
}

// ── Source 5: Alpha Vantage commodity (requires VITE_ALPHA_VANTAGE_KEY) ───────
export async function fetchAlphaVantageCommodity(
  symbol = "WHEAT",
): Promise<WorldBankCommodityPrice[]> {
  if (!ALPHA_VANTAGE_KEY) return [];
  try {
    const url = `https://www.alphavantage.co/query?function=COMMODITY&symbol=${symbol}&interval=monthly&apikey=${ALPHA_VANTAGE_KEY}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!res.ok) throw new Error(`AlphaVantage ${res.status}`);
    const json = await res.json();
    const data = (json as { data?: Array<{ date?: string; value?: string }> })
      .data;
    if (!Array.isArray(data)) return [];
    return data.slice(0, 5).map((item) => ({
      commodity: `${symbol} (Global)`,
      price: parseNum(item.value),
      date: item.date ?? "",
      unit: "USD/bushel",
    }));
  } catch (err) {
    console.warn("AlphaVantage API failed:", err);
    return [];
  }
}

// ── Source 6: Open Data India fallback (cached, always available) ──────────────
const FALLBACK_CACHE_KEY = "argi_opendataindia_fallback";
const FALLBACK_TTL_MS = 24 * 60 * 60 * 1000; // 24hr

interface FallbackCache {
  prices: MandiPrice[];
  fetchedAt: number;
}

function getFallbackCached(): MandiPrice[] | null {
  try {
    const raw = localStorage.getItem(FALLBACK_CACHE_KEY);
    if (!raw) return null;
    const entry = JSON.parse(raw) as FallbackCache;
    if (Date.now() - entry.fetchedAt > FALLBACK_TTL_MS) return null;
    return entry.prices;
  } catch {
    return null;
  }
}

export async function fetchOpenDataIndiaFallback(): Promise<MandiPrice[]> {
  const cached = getFallbackCached();
  if (cached) return cached;

  try {
    const res = await fetch(
      `https://api.data.gov.in/resource/${RESOURCE_ID}?api-key=${API_KEY}&format=json&limit=50`,
      { signal: AbortSignal.timeout(15000) },
    );
    if (!res.ok) throw new Error(`OpenDataIndia ${res.status}`);
    const json = await res.json();
    const records: RawRecord[] = json.records ?? json.data ?? [];
    const prices = records
      .map((r) => ({ ...transformRecord(r), source: "opendataindia" as const }))
      .filter((p) => p.modalPrice > 0);
    if (prices.length > 0) {
      try {
        localStorage.setItem(
          FALLBACK_CACHE_KEY,
          JSON.stringify({ prices, fetchedAt: Date.now() }),
        );
      } catch {
        // ignore
      }
    }
    return prices;
  } catch (err) {
    console.warn("OpenDataIndia fallback failed:", err);
    // Return any previously stored fallback (even if expired)
    try {
      const raw = localStorage.getItem(FALLBACK_CACHE_KEY);
      if (raw) {
        const entry = JSON.parse(raw) as FallbackCache;
        return entry.prices;
      }
    } catch {
      // ignore
    }
    return [];
  }
}

// ── Combined fetch (all sources merged, deduplicated) ─────────────────────────
export async function fetchAllMandiPrices(
  commodity?: string,
  state?: string,
): Promise<MandiPrice[]> {
  const [agmarknet, enam, fallback] = await Promise.allSettled([
    fetchMandiPrices(commodity, state),
    fetchEnamPrices(commodity),
    fetchOpenDataIndiaFallback(),
  ]);

  const agmarknetPrices =
    agmarknet.status === "fulfilled" ? agmarknet.value : [];
  const enamPrices = enam.status === "fulfilled" ? enam.value : [];
  const fallbackPrices = fallback.status === "fulfilled" ? fallback.value : [];

  // Deduplicate by market+commodity key (prefer agmarknet > enam > fallback)
  const seen = new Map<string, MandiPrice>();
  for (const p of [...agmarknetPrices, ...enamPrices, ...fallbackPrices]) {
    const key = `${p.market.toLowerCase()}_${p.commodity.toLowerCase()}`;
    if (!seen.has(key)) {
      seen.set(key, p);
    }
  }

  const combined = Array.from(seen.values());

  // Update timestamp if we got fresh data
  if (agmarknetPrices.length > 0 || enamPrices.length > 0) {
    try {
      localStorage.setItem(LAST_FETCH_KEY, String(Date.now()));
    } catch {
      // ignore
    }
  }

  return combined;
}
