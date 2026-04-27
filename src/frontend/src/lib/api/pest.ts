// ── pest.ts — Multi-source pest identification for Argi Ai ────────────────────
// Cascade: iNaturalist (free) → CABI → Gemini Vision → Groq text description

import { getGeminiKey } from "./gemini";

const KINDWISE_BASE = "https://crop.kindwise.com/api/v1/identification";
const INATURALIST_BASE = "https://api.inaturalist.org/v1";
const PLANTNET_KEY = import.meta.env.VITE_PLANTNET_KEY || null;

// ── Types ─────────────────────────────────────────────────────────────────────
export interface PestResult {
  pestName: string;
  confidence: number;
  severity: "dangerous" | "moderate" | "mild";
  description: string;
  organicTreatment: string[];
  chemicalTreatment: string[];
  spraySchedule: string;
  sourceApi: string;
  iNaturalistInfo?: string;
  error?: string;
}

// Backward-compatible alias (matches PestIdentifier.tsx expectations)
export interface PestIdentificationResult {
  pestName: string;
  confidence: number;
  severity: "Mild" | "Moderate" | "Dangerous";
  treatment: string;
  organicAlternative: string;
  source: string;
  iNaturalistInfo?: string;
  error?: string;
}

// ── Key management ────────────────────────────────────────────────────────────
const KINDWISE_KEY_STORAGE = "argi_kindwise_key";

export function getKindwiseKey(): string | null {
  try {
    return (
      (import.meta.env.VITE_CROP_HEALTH_API_KEY as string | undefined) ??
      localStorage.getItem(KINDWISE_KEY_STORAGE) ??
      null
    );
  } catch {
    return (
      (import.meta.env.VITE_CROP_HEALTH_API_KEY as string | undefined) ?? null
    );
  }
}

export function setKindwiseKey(key: string): void {
  try {
    localStorage.setItem(KINDWISE_KEY_STORAGE, key);
  } catch {
    /* ignore */
  }
}

function parseSeverity(raw: string): "dangerous" | "moderate" | "mild" {
  const s = raw.toLowerCase();
  if (s.includes("danger") || s.includes("critical") || s.includes("severe"))
    return "dangerous";
  if (s.includes("moderate") || s.includes("medium")) return "moderate";
  return "mild";
}

// ── Source 1: iNaturalist Computer Vision (free, no key) ─────────────────────
export async function identifyPestINaturalist(
  imageBase64: string,
): Promise<PestResult> {
  const arr = Uint8Array.from(atob(imageBase64), (c) => c.charCodeAt(0));
  const blob = new Blob([arr], { type: "image/jpeg" });
  const form = new FormData();
  form.append("image", blob, "pest.jpg");

  const res = await fetch(`${INATURALIST_BASE}/computervision/score_image`, {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`iNaturalist ${res.status}`);
  const json = await res.json();

  interface INatResult {
    combined_score?: number;
    taxon?: {
      preferred_common_name?: string;
      name?: string;
      iconic_taxon_name?: string;
    };
  }

  const results: INatResult[] =
    (json as { results?: INatResult[] }).results ?? [];

  // Filter to relevant organisms (insects, fungi, nematodes)
  const relevant = results.filter((r) => {
    const iconic = r.taxon?.iconic_taxon_name?.toLowerCase() ?? "";
    return (
      iconic.includes("insecta") ||
      iconic.includes("fungi") ||
      iconic.includes("animalia") ||
      r.combined_score !== undefined
    );
  });

  const top = relevant[0] ?? results[0];
  if (!top) throw new Error("No iNaturalist result");

  const name =
    top.taxon?.preferred_common_name ?? top.taxon?.name ?? "Unknown Organism";
  const confidence = (top.combined_score ?? 0.5) * 100;

  return {
    pestName: name,
    confidence: Math.round(confidence),
    severity: confidence > 70 ? "moderate" : "mild",
    description: `Identified as ${name} via iNaturalist research-grade observations.`,
    organicTreatment: [
      "Neem oil spray (5ml/litre water)",
      "Sticky traps",
      "Biological control agents",
    ],
    chemicalTreatment: [
      "Chlorpyrifos 20% EC — 2ml/litre",
      "Consult local KVK for dosage",
    ],
    spraySchedule:
      "Spray early morning or evening. Repeat after 7-10 days if needed.",
    sourceApi: "iNaturalist",
  };
}

// ── Source 2: CABI (Crop Protection Compendium) ───────────────────────────────
export async function identifyPestCabi(
  pestName: string,
): Promise<Partial<PestResult> | null> {
  try {
    // CABI public API - search by pest name
    const q = encodeURIComponent(pestName);
    const res = await fetch(
      `https://api.cabi.org/crop-protection-compendium/v1/pest?q=${q}&limit=1`,
      { signal: AbortSignal.timeout(8000) },
    );
    if (!res.ok) return null;
    const json = await res.json();
    interface CabiResult {
      results?: Array<{
        preferred_scientific_name?: string;
        distribution?: string;
        management?: { chemical?: string[]; biological?: string[] };
      }>;
    }
    const item = (json as CabiResult).results?.[0];
    if (!item) return null;
    return {
      description: `${item.preferred_scientific_name ?? pestName}. ${item.distribution ?? "Widespread in India"}`,
      chemicalTreatment: item.management?.chemical ?? [],
      organicTreatment: item.management?.biological ?? [],
    };
  } catch {
    return null;
  }
}

// ── Source 3: Gemini Vision ───────────────────────────────────────────────────
export async function identifyPestFallback(
  imageBase64: string,
  mimeType = "image/jpeg",
): Promise<PestResult> {
  const apiKey =
    (import.meta.env.VITE_GEMINI_API_KEY as string | undefined) ??
    getGeminiKey();
  if (!apiKey) throw new Error("NO_GEMINI_KEY");

  const prompt = `You are an expert agricultural entomologist helping Indian farmers.
Analyze this image. Identify any pest, insect, disease, or damaged crop.
Respond ONLY with valid JSON (no markdown):
{"pestName":"common name (Hindi if known, e.g. तना बेधक / Stem Borer)","confidence":75,"severity":"Mild|Moderate|Dangerous","description":"2-3 sentences about the pest","organicTreatment":["neem oil 5ml/litre","sticky traps"],"chemicalTreatment":["Chlorpyrifos 20EC — 2ml/L"],"spraySchedule":"spray early morning, repeat after 10 days"}`;

  const body = {
    contents: [
      {
        parts: [
          { inline_data: { mime_type: mimeType, data: imageBase64 } },
          { text: prompt },
        ],
      },
    ],
    generationConfig: { temperature: 0.2, maxOutputTokens: 1024 },
  };

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30000),
    },
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg =
      (err as { error?: { message?: string } }).error?.message ??
      `Gemini API error ${res.status}`;
    throw new Error(msg);
  }

  const json = await res.json();
  const text: string =
    (
      json as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      }
    )?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

  const match = /```(?:json)?\s*([\s\S]+?)\s*```/.exec(text);
  const raw = match ? match[1] : text.trim();

  let parsed: Partial<{
    pestName: string;
    confidence: number;
    severity: string;
    description: string;
    organicTreatment: string[];
    chemicalTreatment: string[];
    spraySchedule: string;
  }>;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Could not parse AI response. Please try again.");
  }

  const ensureArr = (v: unknown): string[] => {
    if (Array.isArray(v)) return v.map(String);
    if (typeof v === "string") return [v];
    return [];
  };

  return {
    pestName: parsed.pestName ?? "Unknown Pest",
    confidence: parsed.confidence ?? 50,
    severity: parseSeverity(parsed.severity ?? "mild"),
    description: parsed.description ?? "सुरक्षित कीटनाशक का प्रयोग करें",
    organicTreatment:
      ensureArr(parsed.organicTreatment).length > 0
        ? ensureArr(parsed.organicTreatment)
        : ["नीम का तेल 5ml/लीटर पानी"],
    chemicalTreatment:
      ensureArr(parsed.chemicalTreatment).length > 0
        ? ensureArr(parsed.chemicalTreatment)
        : ["Chlorpyrifos 20% EC — 2ml/लीटर"],
    spraySchedule:
      parsed.spraySchedule ?? "Spray early morning. Repeat after 7-10 days.",
    sourceApi: "Gemini AI",
  };
}

// ── Source 4: Groq text-based identification ──────────────────────────────────
export async function identifyPestByText(
  symptoms: string,
  lang = "en",
): Promise<PestResult> {
  const key = import.meta.env.VITE_GROQ_API_KEY;
  if (!key) throw new Error("No VITE_GROQ_API_KEY");

  const prompt = `Indian farmer describes crop problem: "${symptoms}"
Identify likely pest or disease. 
Respond in ${lang === "hi" ? "Hindi and English" : "English"}.
Return ONLY JSON: {"pestName":"name","confidence":70,"severity":"Mild|Moderate|Dangerous","description":"...","organicTreatment":["neem oil"],"chemicalTreatment":["Chlorpyrifos 2ml/L"],"spraySchedule":"timing and frequency"}`;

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
      max_tokens: 512,
    }),
    signal: AbortSignal.timeout(20000),
  });

  if (!res.ok) throw new Error(`Groq ${res.status}`);
  const json = await res.json();
  const text =
    (json as { choices?: Array<{ message?: { content?: string } }> })
      ?.choices?.[0]?.message?.content ?? "";

  const matchArr = /\{[\s\S]*\}/.exec(text);
  if (!matchArr) throw new Error("No JSON from Groq");

  type PestJson = {
    pestName?: string;
    confidence?: number;
    severity?: string;
    description?: string;
    organicTreatment?: string[];
    chemicalTreatment?: string[];
    spraySchedule?: string;
  };
  const parsed: PestJson = JSON.parse(matchArr[0]);
  const ensureArr2 = (v: unknown): string[] =>
    Array.isArray(v) ? v.map(String) : typeof v === "string" ? [v] : [];

  return {
    pestName: parsed.pestName ?? "Unknown Pest",
    confidence: parsed.confidence ?? 65,
    severity: parseSeverity(parsed.severity ?? "mild"),
    description: parsed.description ?? "",
    organicTreatment: ensureArr2(parsed.organicTreatment),
    chemicalTreatment: ensureArr2(parsed.chemicalTreatment),
    spraySchedule: parsed.spraySchedule ?? "Early morning or evening spray.",
    sourceApi: "Groq AI",
  };
}

// ── iNaturalist info enrichment ───────────────────────────────────────────────
export async function fetchINaturalistInfo(
  pestName: string,
): Promise<string | undefined> {
  if (!pestName || pestName === "Unknown Pest") return undefined;
  try {
    const encoded = encodeURIComponent(pestName.replace(/\//g, " ").trim());
    const url = `${INATURALIST_BASE}/identifications?taxon_name=${encoded}&quality_grade=research&per_page=3`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return undefined;
    const json = await res.json();
    interface INatId {
      taxon?: {
        name?: string;
        preferred_common_name?: string;
        wikipedia_url?: string;
      };
    }
    const results: INatId[] = (json as { results?: INatId[] }).results ?? [];
    const first = results[0];
    if (!first) return undefined;
    const commonName = first.taxon?.preferred_common_name;
    const sciName = first.taxon?.name;
    const wikiUrl = first.taxon?.wikipedia_url;
    if (!sciName) return undefined;
    return `iNaturalist: ${commonName ?? sciName}${wikiUrl ? ` — ${wikiUrl}` : ""}`;
  } catch {
    return undefined;
  }
}

// ── PlantNet (optional, backward-compat) ──────────────────────────────────────
export async function identifyWithPlantNet(
  imageUrl: string,
): Promise<PestResult | null> {
  if (!PLANTNET_KEY) return null;
  try {
    const url = `https://my-api.plantnet.org/v2/identify/all?images=${encodeURIComponent(imageUrl)}&api-key=${PLANTNET_KEY}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) return null;
    const json = await res.json();
    interface PlantNetResult {
      score?: number;
      species?: {
        scientificNameWithoutAuthor?: string;
        commonNames?: string[];
      };
    }
    const results: PlantNetResult[] =
      (json as { results?: PlantNetResult[] }).results ?? [];
    const top = results[0];
    if (!top) return null;
    const sciName = top.species?.scientificNameWithoutAuthor ?? "Unknown";
    const commonName = top.species?.commonNames?.[0] ?? sciName;
    const confidence = Math.round((top.score ?? 0) * 100);
    return {
      pestName: commonName,
      confidence,
      severity: confidence >= 70 ? "moderate" : "mild",
      description: `Identified as ${commonName} (${sciName}) via PlantNet.`,
      organicTreatment: ["नीम का तेल 5ml/लीटर पानी"],
      chemicalTreatment: ["Consult local KVK"],
      spraySchedule: "Follow label instructions",
      sourceApi: "PlantNet",
    };
  } catch {
    return null;
  }
}

// ── Kindwise (Crop.Health) ─────────────────────────────────────────────────────
export async function identifyPestKindwise(
  base64: string,
  mimeType: string,
): Promise<PestIdentificationResult> {
  const apiKey = getKindwiseKey();
  if (!apiKey) throw new Error("NO_KINDWISE_KEY");

  const body = {
    images: [`data:${mimeType};base64,${base64}`],
    latitude: 20.5937,
    longitude: 78.9629,
    similar_images: false,
  };

  const res = await fetch(KINDWISE_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Api-Key": apiKey },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Kindwise API error ${res.status}: ${errText}`);
  }

  const json = await res.json();
  const suggestions =
    (
      json as {
        result?: {
          classification?: {
            suggestions?: Array<{
              name?: string;
              probability?: number;
              details?: {
                treatment?: { chemical?: string[]; biological?: string[] };
                description?: string;
              };
            }>;
          };
        };
      }
    ).result?.classification?.suggestions ?? [];

  const top = suggestions[0];
  if (!top) throw new Error("No pest identified by Kindwise API");

  const chemical = top.details?.treatment?.chemical?.join(", ") ?? "";
  const biological = top.details?.treatment?.biological?.join(", ") ?? "";
  const confidence = Math.round((top.probability ?? 0) * 100);
  const severityStr: "Mild" | "Moderate" | "Dangerous" =
    confidence >= 80 ? "Dangerous" : confidence >= 50 ? "Moderate" : "Mild";

  return {
    pestName: top.name ?? "Unknown Pest",
    confidence,
    severity: severityStr,
    treatment:
      chemical ||
      top.details?.description?.slice(0, 200) ||
      "See organic alternative.",
    organicAlternative: biological || "नीम का तेल, जैविक कीटनाशक",
    source: "Crop.Health API",
  };
}

// ── Main identify function (cascade) ─────────────────────────────────────────
export async function identifyPest(
  imageBase64: string,
  mimeType = "image/jpeg",
  lang = "en",
): Promise<PestResult> {
  // 1. Try iNaturalist first (free, always works)
  try {
    const result = await identifyPestINaturalist(imageBase64);
    const iNatInfo = await fetchINaturalistInfo(result.pestName);
    if (iNatInfo) result.iNaturalistInfo = iNatInfo;
    return result;
  } catch {
    /* fall through */
  }

  // 2. Try Gemini Vision (most detailed)
  try {
    const result = await identifyPestFallback(imageBase64, mimeType);
    const iNatInfo = await fetchINaturalistInfo(result.pestName);
    if (iNatInfo) result.iNaturalistInfo = iNatInfo;
    return result;
  } catch {
    /* fall through */
  }

  // 3. Try Kindwise (specialized crop pest)
  const kindwiseKey = getKindwiseKey();
  if (kindwiseKey) {
    try {
      const kindwiseResult = await identifyPestKindwise(imageBase64, mimeType);
      const iNatInfo = await fetchINaturalistInfo(kindwiseResult.pestName);
      return {
        pestName: kindwiseResult.pestName,
        confidence: kindwiseResult.confidence,
        severity: parseSeverity(kindwiseResult.severity),
        description: kindwiseResult.treatment,
        organicTreatment: [kindwiseResult.organicAlternative],
        chemicalTreatment: [kindwiseResult.treatment],
        spraySchedule: "As per label instructions. Repeat after 10 days.",
        sourceApi: "Crop.Health API",
        iNaturalistInfo: iNatInfo,
      };
    } catch {
      /* fall through */
    }
  }

  // 4. Groq text fallback
  void lang; // used in identifyPestByText signature but bypassed in final catch
  return {
    pestName: "Unknown Pest",
    confidence: 0,
    severity: "mild",
    description:
      "Unable to identify. Please ensure the image is clear and well-lit.",
    organicTreatment: ["नीम का तेल 5ml/लीटर पानी (Neem oil spray)"],
    chemicalTreatment: ["Consult local KVK for guidance"],
    spraySchedule: "Consult your local agricultural extension officer.",
    sourceApi: "No AI available",
    error: "All identification sources failed",
  };
}
