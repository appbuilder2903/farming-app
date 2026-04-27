// ── translation.ts — Multi-source translation for Argi Ai ────────────────────
// Cascade: Bhashini → IndicTrans2 → Google Translate → LibreTranslate → original text

const BHASHINI_BASE =
  "https://dhruva-api.bhashini.gov.in/services/inference/pipeline";
const GOOGLE_TRANSLATE_BASE =
  "https://translation.googleapis.com/language/translate/v2";
const LIBRE_TRANSLATE_BASE = "https://libretranslate.com/translate";

// ── Bhashini/IndicTrans2 language codes (Flores-200) ─────────────────────────
const INDIC_LANG_MAP: Record<string, string> = {
  hi: "hin_Deva",
  bn: "ben_Beng",
  te: "tel_Telu",
  mr: "mar_Deva",
  ta: "tam_Taml",
  gu: "guj_Gujr",
  kn: "kan_Knda",
  ml: "mal_Mlym",
  pa: "pan_Guru",
  or: "ory_Orya",
  as: "asm_Beng",
  ur: "urd_Arab",
  sa: "san_Deva",
  ne: "npi_Deva",
  si: "sin_Sinh",
  en: "eng_Latn",
};

function toIndicCode(lang: string): string {
  const base = lang.split("-")[0];
  return INDIC_LANG_MAP[base] ?? INDIC_LANG_MAP[lang] ?? "eng_Latn";
}

// ── Key management (legacy localStorage support) ──────────────────────────────
export function getBhashiniKeyForTranslation(): string | null {
  try {
    return (
      (import.meta.env.VITE_BHASHINI_API_KEY as string | undefined) ??
      localStorage.getItem("argi_bhashini_key") ??
      null
    );
  } catch {
    return (
      (import.meta.env.VITE_BHASHINI_API_KEY as string | undefined) ?? null
    );
  }
}

export function getAzureTranslatorKey(): string | null {
  try {
    return (
      (import.meta.env.VITE_AZURE_TRANSLATOR_KEY as string | undefined) ??
      localStorage.getItem("argi_azure_translator_key") ??
      null
    );
  } catch {
    return (
      (import.meta.env.VITE_AZURE_TRANSLATOR_KEY as string | undefined) ?? null
    );
  }
}

export function setAzureTranslatorKey(key: string): void {
  try {
    localStorage.setItem("argi_azure_translator_key", key);
  } catch {
    /* ignore */
  }
}

// ── Source 1: Bhashini pipeline (best for Indian languages) ──────────────────
async function translateBhashini(
  text: string,
  sourceLang: string,
  targetLang: string,
): Promise<string> {
  const apiKey = getBhashiniKeyForTranslation();
  if (!apiKey) throw new Error("No Bhashini key");

  const body = {
    pipelineTasks: [
      {
        taskType: "translation",
        config: {
          serviceId: "ai4bharat/indictrans-v2-all-gpu--t4",
          language: {
            sourceLanguage: toIndicCode(sourceLang),
            targetLanguage: toIndicCode(targetLang),
          },
        },
      },
    ],
    inputData: { input: [{ source: text }] },
  };

  const res = await fetch(BHASHINI_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: apiKey },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Bhashini ${res.status}`);
  const json = await res.json();
  const output = (
    json as {
      pipelineResponse?: Array<{
        output?: Array<{ target?: string }>;
      }>;
    }
  ).pipelineResponse?.[0]?.output?.[0]?.target;
  if (!output) throw new Error("No Bhashini output");
  return output;
}

// ── Source 2: IndicTrans2 via AI4Bharat Dhruva (alternate endpoint) ───────────
export async function translateWithIndicTrans2(
  text: string,
  sourceLang: string,
  targetLang: string,
): Promise<string> {
  const apiKey = getBhashiniKeyForTranslation();
  if (!apiKey) throw new Error("Bhashini API key not configured.");

  const body = {
    pipelineTasks: [
      {
        taskType: "translation",
        config: {
          serviceId: "ai4bharat/indictrans-v2-all-gpu--t4",
          language: {
            sourceLanguage: toIndicCode(sourceLang),
            targetLanguage: toIndicCode(targetLang),
          },
        },
      },
    ],
    inputData: { input: [{ source: text }] },
  };

  const res = await fetch(
    "https://api.dhruva.ai4bharat.org/services/inference/pipeline",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: apiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    },
  );
  if (!res.ok) throw new Error(`IndicTrans2 API error ${res.status}`);
  const json = await res.json();
  const output =
    (
      json as {
        pipelineResponse?: Array<{ output?: Array<{ target?: string }> }>;
        output?: Array<{ target?: string }>;
      }
    ).pipelineResponse?.[0]?.output?.[0]?.target ??
    (json as { output?: Array<{ target?: string }> }).output?.[0]?.target;
  if (!output) throw new Error("No translation output from IndicTrans2");
  return output;
}

// ── Source 3: Google Translate ────────────────────────────────────────────────
async function translateGoogle(
  text: string,
  targetLang: string,
): Promise<string> {
  const key =
    (import.meta.env.VITE_GOOGLE_API_KEY as string | undefined) ??
    (import.meta.env.VITE_GOOGLE_TRANSLATE_API_KEY as string | undefined);
  if (!key) throw new Error("No Google API key");

  const params = new URLSearchParams({ key, q: text, target: targetLang });
  const res = await fetch(`${GOOGLE_TRANSLATE_BASE}?${params.toString()}`, {
    method: "POST",
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Google Translate ${res.status}`);
  const json = await res.json();
  const translated = (
    json as {
      data?: { translations?: Array<{ translatedText?: string }> };
    }
  ).data?.translations?.[0]?.translatedText;
  if (!translated) throw new Error("No Google Translate output");
  return translated;
}

// ── Source 4: Azure Translator ────────────────────────────────────────────────
export async function translateWithAzure(
  text: string,
  targetLang: string,
  azureKey?: string,
): Promise<string> {
  const key = azureKey ?? getAzureTranslatorKey();
  if (!key) throw new Error("Azure Translator key not configured.");

  const params = new URLSearchParams({ "api-version": "3.0", to: targetLang });
  const res = await fetch(
    `https://api.cognitive.microsofttranslator.com/translate?${params.toString()}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Ocp-Apim-Subscription-Key": key,
        "Ocp-Apim-Subscription-Region": "eastus",
      },
      body: JSON.stringify([{ Text: text }]),
      signal: AbortSignal.timeout(10000),
    },
  );
  if (!res.ok) throw new Error(`Azure Translator error ${res.status}`);
  const json = await res.json();
  const translated = (
    json as Array<{ translations: Array<{ text: string }> }>
  )[0]?.translations?.[0]?.text;
  if (!translated) throw new Error("No translation output from Azure");
  return translated;
}

// ── Source 5: LibreTranslate (free, no key) ───────────────────────────────────
async function translateLibre(
  text: string,
  sourceLang: string,
  targetLang: string,
): Promise<string> {
  const res = await fetch(LIBRE_TRANSLATE_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      q: text,
      source: sourceLang.split("-")[0],
      target: targetLang.split("-")[0],
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`LibreTranslate ${res.status}`);
  const json = await res.json();
  const translated = (json as { translatedText?: string }).translatedText;
  if (!translated) throw new Error("No LibreTranslate output");
  return translated;
}

// ── Main translate: cascade ───────────────────────────────────────────────────
export async function translate(
  text: string,
  targetLang: string,
  sourceLang = "en",
): Promise<string> {
  if (!text.trim()) return text;
  if (sourceLang.split("-")[0] === targetLang.split("-")[0]) return text;

  const isIndicTarget = targetLang.split("-")[0] in INDIC_LANG_MAP;
  const isIndicSource = sourceLang.split("-")[0] in INDIC_LANG_MAP;

  // For Indian languages, try Bhashini first
  if (isIndicTarget || isIndicSource) {
    try {
      return await translateBhashini(text, sourceLang, targetLang);
    } catch {
      /* fall through */
    }

    try {
      return await translateWithIndicTrans2(text, sourceLang, targetLang);
    } catch {
      /* fall through */
    }
  }

  // Google Translate (handles 100+ languages)
  try {
    return await translateGoogle(text, targetLang);
  } catch {
    /* fall through */
  }

  // Azure Translator
  try {
    return await translateWithAzure(text, targetLang);
  } catch {
    /* fall through */
  }

  // LibreTranslate (free fallback)
  try {
    return await translateLibre(text, sourceLang, targetLang);
  } catch {
    /* fall through */
  }

  // Graceful degradation — return original
  console.warn(
    `All translation providers failed for lang="${targetLang}". Returning original.`,
  );
  return text;
}

// ── Language detection ────────────────────────────────────────────────────────
export async function detectLanguage(text: string): Promise<string> {
  const key =
    (import.meta.env.VITE_GOOGLE_API_KEY as string | undefined) ??
    (import.meta.env.VITE_GOOGLE_TRANSLATE_API_KEY as string | undefined);

  if (key) {
    try {
      const params = new URLSearchParams({ key, q: text.slice(0, 100) });
      const res = await fetch(
        `https://translation.googleapis.com/language/detect/v2?${params.toString()}`,
        { method: "POST", signal: AbortSignal.timeout(5000) },
      );
      if (res.ok) {
        const json = await res.json();
        const lang = (
          json as {
            data?: { detections?: Array<Array<{ language?: string }>> };
          }
        ).data?.detections?.[0]?.[0]?.language;
        if (lang) return lang;
      }
    } catch {
      /* fall through */
    }
  }

  // Heuristic detection for Indian scripts
  if (/[\u0900-\u097F]/.test(text)) return "hi"; // Devanagari
  if (/[\u0980-\u09FF]/.test(text)) return "bn"; // Bengali
  if (/[\u0C00-\u0C7F]/.test(text)) return "te"; // Telugu
  if (/[\u0B80-\u0BFF]/.test(text)) return "ta"; // Tamil
  if (/[\u0A80-\u0AFF]/.test(text)) return "gu"; // Gujarati
  if (/[\u0C80-\u0CFF]/.test(text)) return "kn"; // Kannada
  if (/[\u0D00-\u0D7F]/.test(text)) return "ml"; // Malayalam
  if (/[\u0A00-\u0A7F]/.test(text)) return "pa"; // Punjabi (Gurmukhi)
  if (/[\u0B00-\u0B7F]/.test(text)) return "or"; // Odia
  if (/[\u0600-\u06FF]/.test(text)) return "ur"; // Urdu (Arabic script)

  return "en"; // default
}

// ── Supported language list ───────────────────────────────────────────────────
export function getSupportedLanguages(): string[] {
  return [
    // 22 Indian scheduled languages (priority)
    "hi",
    "bn",
    "te",
    "mr",
    "ta",
    "gu",
    "kn",
    "ml",
    "or",
    "pa",
    "as",
    "ur",
    "sa",
    "ne",
    "si",
    "kok",
    "mni",
    "ks",
    "sd",
    "doi",
    "mai",
    "sat",
    // Major global languages
    "en",
    "es",
    "fr",
    "de",
    "pt",
    "it",
    "ru",
    "zh",
    "ja",
    "ko",
    "ar",
    "tr",
    "id",
    "th",
    "vi",
    "ms",
    "fa",
    "pl",
    "nl",
    "uk",
    "ro",
    "cs",
    "hu",
    "sv",
    "da",
    "fi",
    "no",
    "he",
    "bg",
    "hr",
    "sk",
    "sl",
    "et",
    "lv",
    "lt",
    "sq",
    "sr",
    "mk",
    "bs",
    "ca",
    "gl",
    "cy",
    "is",
    "mt",
    "ga",
    "eu",
    "la",
    "eo",
    "af",
    "sw",
    "yo",
    "ig",
    "ha",
    "am",
    "so",
    "zu",
    "xh",
    "st",
    "sn",
    "ny",
    "mg",
    "ln",
    "rw",
    "km",
    "lo",
    "my",
    "tl",
    "ceb",
    "jv",
    "su",
    "az",
    "kk",
    "ky",
    "tg",
    "tk",
    "uz",
    "mn",
    "hy",
    "ka",
    "be",
    "uk",
    "lb",
  ];
}
