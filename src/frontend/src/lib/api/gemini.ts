import type { CropDiagnosis } from "@/lib/backend";
import { withLoicProtection } from "@/lib/lowcProtection";

const STORAGE_KEY = "GEMINI_API_KEY";
const OPENAI_STORAGE_KEY = "argi_openai_key";

export function getGeminiKey(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setGeminiKey(key: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, key);
  } catch {
    // ignore
  }
}

export function getOpenAIKey(): string | null {
  try {
    return localStorage.getItem(OPENAI_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setOpenAIKey(key: string): void {
  try {
    localStorage.setItem(OPENAI_STORAGE_KEY, key);
  } catch {
    // ignore
  }
}

function parseJsonSafe(text: string): Partial<CropDiagnosis> | null {
  const match = /```(?:json)?\s*([\s\S]+?)\s*```/.exec(text);
  const raw = match ? match[1] : text.trim();
  try {
    return JSON.parse(raw) as Partial<CropDiagnosis>;
  } catch {
    return null;
  }
}

const CROP_PROMPT = `You are an expert agricultural plant pathologist. Analyze this crop image and respond ONLY with valid JSON (no markdown, no explanation):
{
  "diseaseName": "string (disease name or 'Healthy' if no disease)",
  "confidence": number (0-100),
  "severity": "low|medium|high|critical",
  "aiResult": "2-3 sentence description of what you see",
  "treatmentNotes": "practical treatment steps for the farmer",
  "medicineRecommendation": "specific medicine/pesticide name and dosage if applicable",
  "fertilizerRecommendation": "fertilizer recommendation if applicable"
}`;

function buildDiagnosisFromParsed(
  parsed: Partial<CropDiagnosis>,
): CropDiagnosis {
  return {
    diseaseName: parsed.diseaseName ?? "Unknown",
    confidence: parsed.confidence ?? 0,
    severity: parsed.severity ?? "low",
    aiResult: parsed.aiResult ?? "",
    treatmentNotes: parsed.treatmentNotes ?? "",
    medicineRecommendation: parsed.medicineRecommendation ?? "",
    fertilizerRecommendation: parsed.fertilizerRecommendation ?? "",
    timestamp: Date.now(),
  };
}

export async function analyzeCropImage(
  imageBase64: string,
  mimeType: string,
): Promise<CropDiagnosis> {
  const apiKey = getGeminiKey();
  if (!apiKey) {
    throw new Error(
      "Gemini API key not configured. Please add your key in Settings → AI Key.",
    );
  }

  const body = {
    contents: [
      {
        parts: [
          { inline_data: { mime_type: mimeType, data: imageBase64 } },
          { text: CROP_PROMPT },
        ],
      },
    ],
    generationConfig: { temperature: 0.2, maxOutputTokens: 1024 },
  };

  const res = await withLoicProtection("gemini", () =>
    fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(30000),
      },
    ),
  );
  if (!res)
    throw new Error("Request blocked by rate limiter. Please try again.");

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg =
      (err as { error?: { message?: string } }).error?.message ??
      `API error ${res.status}`;
    throw new Error(msg);
  }

  const json = await res.json();
  const text: string = json?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

  const parsed = parseJsonSafe(text);
  if (!parsed)
    throw new Error("Could not parse AI response. Please try again.");
  return buildDiagnosisFromParsed(parsed);
}

async function analyzeCropImageWithGPT4oVision(
  imageBase64: string,
  mimeType: string,
): Promise<CropDiagnosis> {
  const apiKey = getOpenAIKey();
  if (!apiKey) throw new Error("OpenAI API key not configured.");

  const dataUrl = `data:${mimeType};base64,${imageBase64}`;

  const body = {
    model: "gpt-4o",
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: CROP_PROMPT },
          { type: "image_url", image_url: { url: dataUrl, detail: "low" } },
        ],
      },
    ],
    max_tokens: 1024,
    temperature: 0.2,
  };

  const res = await withLoicProtection("gpt4o-vision", () =>
    fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30000),
    }),
  );
  if (!res)
    throw new Error("Request blocked by rate limiter. Please try again.");

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg =
      (err as { error?: { message?: string } }).error?.message ??
      `OpenAI API error ${res.status}`;
    throw new Error(msg);
  }

  const json = await res.json();
  const text: string = json?.choices?.[0]?.message?.content ?? "";
  const parsed = parseJsonSafe(text);
  if (!parsed) throw new Error("Could not parse GPT-4o response.");
  return buildDiagnosisFromParsed(parsed);
}

export type AnalysisSource = "gemini" | "gpt4o";

export interface CropDiagnosisWithSource extends CropDiagnosis {
  source: AnalysisSource;
}

export async function analyzeCropImageWithFallback(
  imageBase64: string,
  mimeType: string,
): Promise<CropDiagnosisWithSource> {
  // Try Gemini 2.5 Flash first
  try {
    const result = await analyzeCropImage(imageBase64, mimeType);
    return { ...result, source: "gemini" };
  } catch (geminiErr) {
    console.warn("Gemini failed, falling back to GPT-4o Vision:", geminiErr);
  }

  // Fallback: GPT-4o Vision
  const result = await analyzeCropImageWithGPT4oVision(imageBase64, mimeType);
  return { ...result, source: "gpt4o" };
}
