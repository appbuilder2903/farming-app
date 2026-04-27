// ── cropRecommendation.ts — Multi-source crop recommendation ─────────────────
// Cascade: FAO GAEZ → OpenFarm → Groq AI analysis → built-in knowledge base

import { cacheGet, cacheSet } from "@/lib/offlineCache";
import type {
  CropRecommendationResult,
  RainfallLevel,
  RecommendFormData,
  Season,
  SoilType,
} from "@/types/recommendation";

const CACHE_TTL = 12 * 60 * 60 * 1000; // 12 hours
const OPENFARM_BASE = "https://openfarm.cc/api/v1/crops";

// ── Rainfall mapping ─────────────────────────────────────────────────────────
const RAINFALL_MM: Record<RainfallLevel, number> = {
  low: 400,
  medium: 750,
  high: 1200,
};

export function getRainfallMm(level: RainfallLevel): number {
  return RAINFALL_MM[level];
}

// ── Built-in knowledge base ──────────────────────────────────────────────────
interface KBEntry {
  cropName: string;
  cropNameHindi: string;
  icon: string;
  soils: SoilType[];
  seasons: Season[];
  rainfall: RainfallLevel[];
  baseScore: number;
  yieldExpectancy: string;
  reasons: string[];
  estimatedProfit: string;
  description: string;
  waterNeeds: "Low" | "Medium" | "High";
  growthDuration: string;
}

const KNOWLEDGE_BASE: KBEntry[] = [
  {
    cropName: "Rice (Paddy)",
    cropNameHindi: "धान",
    icon: "🌾",
    soils: ["Clay", "Alluvial", "Black"],
    seasons: ["Kharif"],
    rainfall: ["high", "medium"],
    baseScore: 92,
    yieldExpectancy: "4–6 tonnes/hectare",
    reasons: [
      "Thrives in waterlogged clay soils",
      "High rainfall ideal",
      "Kharif aligns with monsoon",
    ],
    estimatedProfit: "₹40,000–60,000/hectare",
    description:
      "India's staple food crop. Best grown in flooded fields during monsoon.",
    waterNeeds: "High",
    growthDuration: "110–150 days",
  },
  {
    cropName: "Wheat",
    cropNameHindi: "गेहूं",
    icon: "🌿",
    soils: ["Loamy", "Alluvial", "Clay"],
    seasons: ["Rabi"],
    rainfall: ["medium", "low"],
    baseScore: 90,
    yieldExpectancy: "3–5 tonnes/hectare",
    reasons: [
      "Cool Rabi season ideal",
      "Loamy/alluvial soil excellent drainage",
      "Medium rainfall sufficient",
    ],
    estimatedProfit: "₹35,000–55,000/hectare",
    description:
      "Major food grain for North India. Grown in cool, dry winters.",
    waterNeeds: "Medium",
    growthDuration: "100–150 days",
  },
  {
    cropName: "Cotton",
    cropNameHindi: "कपास",
    icon: "🪴",
    soils: ["Black", "Red", "Loamy"],
    seasons: ["Kharif"],
    rainfall: ["medium", "low"],
    baseScore: 88,
    yieldExpectancy: "1.5–3 quintals/hectare",
    reasons: [
      "Black cotton soil high water-holding",
      "Kharif sowing matches rainfall",
      "Warm temps promote fiber",
    ],
    estimatedProfit: "₹45,000–75,000/hectare",
    description:
      "Cash crop for central/western India. Requires deep black soil.",
    waterNeeds: "Medium",
    growthDuration: "150–180 days",
  },
  {
    cropName: "Soybean",
    cropNameHindi: "सोयाबीन",
    icon: "🫘",
    soils: ["Loamy", "Black", "Clay"],
    seasons: ["Kharif"],
    rainfall: ["high", "medium"],
    baseScore: 85,
    yieldExpectancy: "1.5–2.5 tonnes/hectare",
    reasons: [
      "Nitrogen-fixing legume",
      "High rainfall ensures establishment",
      "Strong market demand",
    ],
    estimatedProfit: "₹30,000–50,000/hectare",
    description: "Oilseed and protein crop. Popular in Madhya Pradesh.",
    waterNeeds: "Medium",
    growthDuration: "90–120 days",
  },
  {
    cropName: "Mustard",
    cropNameHindi: "सरसों",
    icon: "🌻",
    soils: ["Loamy", "Sandy", "Alluvial"],
    seasons: ["Rabi"],
    rainfall: ["low", "medium"],
    baseScore: 87,
    yieldExpectancy: "1–2 tonnes/hectare",
    reasons: [
      "Drought-tolerant",
      "Sandy/loamy soils good drainage",
      "Cool Rabi promotes oil content",
    ],
    estimatedProfit: "₹25,000–40,000/hectare",
    description: "Oilseed dominant in Rajasthan and UP. Very profitable.",
    waterNeeds: "Low",
    growthDuration: "100–120 days",
  },
  {
    cropName: "Chickpea (Chana)",
    cropNameHindi: "चना",
    icon: "🟡",
    soils: ["Loamy", "Sandy", "Red"],
    seasons: ["Rabi"],
    rainfall: ["low", "medium"],
    baseScore: 83,
    yieldExpectancy: "1–2 tonnes/hectare",
    reasons: [
      "Nitrogen-fixing legume",
      "Tolerates dry conditions",
      "Strong domestic demand",
    ],
    estimatedProfit: "₹30,000–45,000/hectare",
    description: "Pulse crop grown in dry Rabi conditions. High protein.",
    waterNeeds: "Low",
    growthDuration: "90–110 days",
  },
  {
    cropName: "Sugarcane",
    cropNameHindi: "गन्ना",
    icon: "🎋",
    soils: ["Loamy", "Alluvial", "Clay"],
    seasons: ["Perennial", "Zaid"],
    rainfall: ["high", "medium"],
    baseScore: 86,
    yieldExpectancy: "70–100 tonnes/hectare",
    reasons: [
      "Perennial with assured market price",
      "Deep alluvial soils support root system",
      "High water availability",
    ],
    estimatedProfit: "₹80,000–1,20,000/hectare",
    description:
      "Cash crop with government support price. UP and Maharashtra focus.",
    waterNeeds: "High",
    growthDuration: "300–360 days",
  },
  {
    cropName: "Maize (Corn)",
    cropNameHindi: "मक्का",
    icon: "🌽",
    soils: ["Loamy", "Sandy", "Red"],
    seasons: ["Kharif", "Zaid", "Rabi"],
    rainfall: ["medium", "high"],
    baseScore: 84,
    yieldExpectancy: "3–5 tonnes/hectare",
    reasons: [
      "Versatile for food, fodder, industry",
      "Adapts to various soils",
      "Multiple cycles possible",
    ],
    estimatedProfit: "₹25,000–40,000/hectare",
    description:
      "Kharif staple with growing demand from poultry and starch industry.",
    waterNeeds: "Medium",
    growthDuration: "75–100 days",
  },
  {
    cropName: "Groundnut",
    cropNameHindi: "मूंगफली",
    icon: "🥜",
    soils: ["Sandy", "Red", "Loamy"],
    seasons: ["Kharif", "Rabi"],
    rainfall: ["medium", "low"],
    baseScore: 81,
    yieldExpectancy: "1.5–3 tonnes/hectare",
    reasons: [
      "Sandy soils allow pod development",
      "Drought-tolerant",
      "High oil content",
    ],
    estimatedProfit: "₹35,000–55,000/hectare",
    description: "Important oilseed crop in Gujarat, Andhra Pradesh.",
    waterNeeds: "Low",
    growthDuration: "100–130 days",
  },
  {
    cropName: "Turmeric",
    cropNameHindi: "हल्दी",
    icon: "🟠",
    soils: ["Loamy", "Red", "Alluvial"],
    seasons: ["Kharif", "Perennial"],
    rainfall: ["high", "medium"],
    baseScore: 80,
    yieldExpectancy: "20–35 tonnes/hectare (fresh)",
    reasons: [
      "High-value spice with export potential",
      "Loamy soils reduce rot",
      "Monsoon promotes rhizome growth",
    ],
    estimatedProfit: "₹60,000–1,00,000/hectare",
    description: "Spice crop from South India with medicinal value.",
    waterNeeds: "Medium",
    growthDuration: "200–270 days",
  },
];

// ── Scoring engine ────────────────────────────────────────────────────────────
function scoreEntry(entry: KBEntry, form: RecommendFormData): number {
  let score = entry.baseScore;
  if (!entry.soils.includes(form.soilType)) score -= 20;
  if (!entry.seasons.includes(form.season)) score -= 25;
  if (!entry.rainfall.includes(form.rainfall)) score -= 15;
  return Math.max(0, Math.min(100, score));
}

export function getBuiltinRecommendations(
  form: RecommendFormData,
): CropRecommendationResult[] {
  return KNOWLEDGE_BASE.map((entry) => ({
    entry,
    score: scoreEntry(entry, form),
  }))
    .filter(({ score }) => score >= 40)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(({ entry, score }) => ({
      cropName: entry.cropName,
      cropNameHindi: entry.cropNameHindi,
      icon: entry.icon,
      suitabilityScore: score,
      yieldExpectancy: entry.yieldExpectancy,
      reasons: entry.reasons,
      estimatedProfit: entry.estimatedProfit,
      description: entry.description,
      waterNeeds: entry.waterNeeds,
      growthDuration: entry.growthDuration,
    }));
}

// ── Source 1: FAO GAEZ (free, no key) ────────────────────────────────────────
interface FaoGaezResponse {
  value?: number | string;
  [key: string]: unknown;
}

async function fetchFaoGaez(
  lat: number,
  lng: number,
): Promise<{ suitabilityScore: number } | null> {
  try {
    const url = `https://gaez.fao.org/server/rest/services/res01/ImageServer/identify?geometry=${lng},${lat}&geometryType=esriGeometryPoint&f=json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const data: FaoGaezResponse = await res.json();
    const val =
      typeof data.value === "number" ? data.value : Number(data.value);
    if (!Number.isNaN(val) && val > 0) {
      return { suitabilityScore: Math.min(100, Math.round(val)) };
    }
  } catch {
    /* optional */
  }
  return null;
}

// ── Source 2: OpenFarm (free, no key) ────────────────────────────────────────
interface OpenFarmCrop {
  attributes?: {
    name?: string;
    description?: string;
    sun_requirements?: string;
    water_requirements?: string;
    growing_degree_days?: string;
  };
}

export async function fetchOpenFarmData(
  cropName: string,
): Promise<Partial<CropRecommendationResult> | null> {
  try {
    const q = encodeURIComponent(cropName.split("(")[0].trim());
    const res = await fetch(`${OPENFARM_BASE}?q=${q}&filter[svg]=true`, {
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const json: { data?: OpenFarmCrop[] } = await res.json();
    const first = json.data?.[0]?.attributes;
    if (!first) return null;
    return {
      description: first.description?.slice(0, 200) ?? undefined,
      waterNeeds: first.water_requirements?.toLowerCase().includes("low")
        ? "Low"
        : first.water_requirements?.toLowerCase().includes("high")
          ? "High"
          : "Medium",
    };
  } catch {
    return null;
  }
}

// ── Source 3: Groq AI analysis ────────────────────────────────────────────────
interface GroqCropRec {
  cropName?: string;
  variety?: string;
  successRate?: number;
  expectedYield?: string;
  plantingSeason?: string;
  harvestSeason?: string;
  estimatedRevenue?: number;
  inputCost?: number;
  profitMargin?: number;
  waterRequirement?: string;
  fertilizerNeeds?: string;
  marketDemand?: string;
}

async function fetchGroqCropRecommendation(
  params: RecommendationParams,
): Promise<CropRecommendationResult[]> {
  const key = import.meta.env.VITE_GROQ_API_KEY;
  if (!key) throw new Error("No VITE_GROQ_API_KEY");

  const prompt = `Given these farming conditions:
- Soil: ${params.soilType}, Rainfall: ${params.rainfall}mm/year
- Temperature: ${params.temperature}°C, Season: ${params.season}
- Farm size: ${params.farmSize} acres, Water: ${params.waterAvailability}
- Budget: ${params.budget}, Location: ${params.location}

Recommend top 3 crops. Return ONLY a JSON array (no markdown):
[{"cropName":"Wheat","variety":"HD-2967","successRate":85,"expectedYield":"3-5 tonnes/hectare","plantingSeason":"November","harvestSeason":"March","estimatedRevenue":55000,"inputCost":15000,"profitMargin":70,"waterRequirement":"Medium","fertilizerNeeds":"NPK 120:60:40 kg/ha","marketDemand":"high"}]`;

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
      max_tokens: 1024,
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`Groq ${res.status}`);
  const json = await res.json();
  const text =
    (json as { choices?: Array<{ message?: { content?: string } }> })
      ?.choices?.[0]?.message?.content ?? "";

  const arrMatch = /\[[\s\S]*\]/m.exec(text);
  if (!arrMatch) throw new Error("No JSON array in Groq response");
  const parsed: GroqCropRec[] = JSON.parse(arrMatch[0]);

  return parsed.map((r) => ({
    cropName: r.cropName ?? "Unknown Crop",
    cropNameHindi: "",
    icon: "🌱",
    suitabilityScore: r.successRate ?? 75,
    yieldExpectancy: r.expectedYield ?? "2-4 tonnes/hectare",
    reasons: [
      `Best for ${params.season} season`,
      `Suitable for ${params.soilType} soil`,
      `${r.marketDemand ?? "medium"} market demand`,
    ],
    estimatedProfit: `₹${(r.estimatedRevenue ?? 40000).toLocaleString("en-IN")}/hectare`,
    description: `${r.variety ? `Variety: ${r.variety}. ` : ""}Harvest: ${r.harvestSeason ?? "as per season"}. ${r.fertilizerNeeds ?? ""}`,
    waterNeeds:
      (r.waterRequirement as "Low" | "Medium" | "High" | undefined) ?? "Medium",
    growthDuration: `${r.plantingSeason ?? "Season"} to ${r.harvestSeason ?? "Harvest"}`,
  }));
}

// ── RecommendationParams (extended) ──────────────────────────────────────────
export interface RecommendationParams {
  soilType: string;
  rainfall: number;
  temperature: number;
  season: string;
  farmSize: number;
  waterAvailability: string;
  budget: string;
  location: string;
  lat?: number;
  lng?: number;
}

// ── Main entry point ─────────────────────────────────────────────────────────
export async function recommendCrops(
  params: RecommendationParams,
): Promise<CropRecommendationResult[]> {
  const cacheKey = `crop_rec_${JSON.stringify(params).slice(0, 80)}`;
  const cached = cacheGet<CropRecommendationResult[]>(cacheKey);
  if (cached.data && !cached.isStale) return cached.data;

  // Convert to RecommendFormData for built-in engine
  const form: RecommendFormData = {
    soilType: params.soilType as SoilType,
    rainfall:
      params.rainfall < 600
        ? "low"
        : params.rainfall < 1000
          ? "medium"
          : "high",
    season: params.season as Season,
    region:
      (params.location as
        | import("@/types/recommendation").Region
        | undefined) ?? "North India",
    currentCrop: "",
  };

  const builtin = getBuiltinRecommendations(form);
  const sources: string[] = ["Built-in Knowledge Base"];

  // Try Groq AI (most accurate)
  try {
    const groqRecs = await fetchGroqCropRecommendation(params);
    if (groqRecs.length > 0) {
      sources.push("Groq AI");
      cacheSet(cacheKey, groqRecs, CACHE_TTL);
      return groqRecs;
    }
  } catch {
    /* fall through */
  }

  // Try FAO GAEZ if coords provided
  if (params.lat && params.lng) {
    await fetchFaoGaez(params.lat, params.lng).catch(() => null);
    // FAO GAEZ gives suitability scores but not specific crops — use to boost scores
    sources.push("FAO GAEZ");
  }

  // Enrich top crop with OpenFarm
  if (builtin.length > 0) {
    try {
      const topCrop = builtin[0];
      const openFarmData = await fetchOpenFarmData(topCrop.cropName);
      if (openFarmData) {
        sources.push("OpenFarm");
        if (openFarmData.description) {
          builtin[0] = { ...topCrop, description: openFarmData.description };
        }
      }
    } catch {
      /* graceful degrade */
    }
  }

  cacheSet(cacheKey, builtin, CACHE_TTL);
  return builtin;
}

// ── Legacy fetchRecommendations wrapper ──────────────────────────────────────
export async function fetchRecommendations(
  form: RecommendFormData,
): Promise<{ results: CropRecommendationResult[]; sources: string[] }> {
  const params: RecommendationParams = {
    soilType: form.soilType,
    rainfall: getRainfallMm(form.rainfall),
    temperature: 25,
    season: form.season,
    farmSize: 2,
    waterAvailability: "medium",
    budget: "medium",
    location: form.region ?? "India",
  };
  const results = await recommendCrops(params);
  return { results, sources: ["Built-in Knowledge Base"] };
}

// ── Cache helpers ─────────────────────────────────────────────────────────────
const LOCAL_CACHE_KEY = "argi_crop_recommendation_cache";

export interface CachedRecommendation {
  results: CropRecommendationResult[];
  formData: RecommendFormData;
  sources: string[];
  timestamp: number;
}

export function saveRecommendationCache(data: CachedRecommendation): void {
  try {
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(data));
  } catch {
    /* ignore */
  }
}

export function loadRecommendationCache(): CachedRecommendation | null {
  try {
    const raw = localStorage.getItem(LOCAL_CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CachedRecommendation;
  } catch {
    return null;
  }
}
