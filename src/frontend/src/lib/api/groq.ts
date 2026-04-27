// ── groq.ts — Zero-config AI chat with FAQ fallback ──────────────────────────
// Priority: (1) VITE_GROQ_API_KEY, (2) VITE_OPENROUTER_API_KEY, (3) FAQ mode

import { withLoicProtection } from "@/lib/lowcProtection";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const TIMEOUT_MS = 25_000;

// Legacy localStorage key — still checked for backward compatibility
const STORAGE_KEY_GROQ = "GROQ_API_KEY";

export type AIModel =
  | "llama-3.3-70b-versatile"
  | "mixtral-8x7b-32768"
  | "meta-llama/llama-4-scout"
  | "perplexity/sonar-online"
  | "faq-mode";

export interface ModelOption {
  id: AIModel;
  label: string;
  provider: "groq" | "openrouter" | "faq";
  requiresEnvKey: "VITE_GROQ_API_KEY" | "VITE_OPENROUTER_API_KEY" | null;
}

export const MODEL_OPTIONS: ModelOption[] = [
  {
    id: "llama-3.3-70b-versatile",
    label: "Groq Llama 3.3 70B",
    provider: "groq",
    requiresEnvKey: "VITE_GROQ_API_KEY",
  },
  {
    id: "mixtral-8x7b-32768",
    label: "Groq Mixtral 8x7B",
    provider: "groq",
    requiresEnvKey: "VITE_GROQ_API_KEY",
  },
  {
    id: "meta-llama/llama-4-scout",
    label: "OpenRouter Llama 4 Scout",
    provider: "openrouter",
    requiresEnvKey: "VITE_OPENROUTER_API_KEY",
  },
  {
    id: "perplexity/sonar-online",
    label: "Perplexity Sonar",
    provider: "openrouter",
    requiresEnvKey: "VITE_OPENROUTER_API_KEY",
  },
];

export interface GroqMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface GroqResponse {
  message: string;
  model: string;
  error?: string;
  isFaqMode?: boolean;
}

// ── API key resolution ────────────────────────────────────────────────────────

export function getGroqEnvKey(): string | null {
  return import.meta.env.VITE_GROQ_API_KEY || null;
}

export function getOpenRouterEnvKey(): string | null {
  return import.meta.env.VITE_OPENROUTER_API_KEY || null;
}

/** Legacy: check localStorage for key saved in older app versions */
export function getGroqKey(): string | null {
  try {
    return (
      import.meta.env.VITE_GROQ_API_KEY ||
      localStorage.getItem(STORAGE_KEY_GROQ) ||
      null
    );
  } catch {
    return import.meta.env.VITE_GROQ_API_KEY || null;
  }
}

/** Legacy setter — still works, saved to localStorage */
export function setGroqKey(key: string): void {
  try {
    localStorage.setItem(STORAGE_KEY_GROQ, key);
  } catch {
    // ignore
  }
}

export function getAvailableModels(): ModelOption[] {
  const hasGroq = !!getGroqEnvKey();
  const hasOpenRouter = !!getOpenRouterEnvKey();
  return MODEL_OPTIONS.filter((m) => {
    if (m.requiresEnvKey === "VITE_GROQ_API_KEY") return hasGroq;
    if (m.requiresEnvKey === "VITE_OPENROUTER_API_KEY") return hasOpenRouter;
    return false;
  });
}

export function getDefaultModel(): AIModel {
  const available = getAvailableModels();
  return available[0]?.id ?? "faq-mode";
}

export function isFaqModeActive(): boolean {
  return getAvailableModels().length === 0;
}

// ── SYSTEM PROMPT ─────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are a helpful agricultural advisor for Indian farmers. 
Answer in the farmer's language (Hindi or English based on their question). 
Give practical, simple advice about crops, weather, pests, pest control, fertilizers, government schemes, and farming. 
Keep answers brief and easy to understand. Use Hindi words where appropriate for Indian crops and practices.`;

// ── HTTP call helpers ────────────────────────────────────────────────────────

async function callGroq(
  messages: GroqMessage[],
  apiKey: string,
  model: string,
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await withLoicProtection("groq", () =>
      fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.4,
          max_tokens: 512,
          stream: false,
        }),
        signal: controller.signal,
      }),
    );
    if (!res) throw new Error("Groq request blocked by rate limiter.");
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const msg =
        (err as { error?: { message?: string } }).error?.message ??
        `API error ${res.status}`;
      throw new Error(msg);
    }
    const json = await res.json();
    return (
      (
        json as {
          choices?: Array<{ message?: { content?: string } }>;
        }
      )?.choices?.[0]?.message?.content ?? ""
    );
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenRouter(
  messages: GroqMessage[],
  apiKey: string,
  model: string,
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await withLoicProtection("openrouter", () =>
      fetch(OPENROUTER_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "HTTP-Referer": window.location.origin,
          "X-Title": "Argi Ai",
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.4,
          max_tokens: 512,
        }),
        signal: controller.signal,
      }),
    );
    if (!res) throw new Error("OpenRouter request blocked by rate limiter.");
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const msg =
        (err as { error?: { message?: string } }).error?.message ??
        `OpenRouter error ${res.status}`;
      throw new Error(msg);
    }
    const json = await res.json();
    return (
      (
        json as {
          choices?: Array<{ message?: { content?: string } }>;
        }
      )?.choices?.[0]?.message?.content ?? ""
    );
  } finally {
    clearTimeout(timer);
  }
}

// ── Main send function ────────────────────────────────────────────────────────

export async function sendGroqMessage(
  messages: GroqMessage[],
  _apiKey?: string,
  selectedModel?: AIModel,
): Promise<GroqResponse> {
  const withSystem: GroqMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...messages,
  ];

  const groqKey = getGroqEnvKey();
  const openRouterKey = getOpenRouterEnvKey();

  // Determine which model / provider to use
  const model = selectedModel ?? getDefaultModel();

  if (model === "faq-mode") {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    return faqModeResponse(lastUser?.content ?? "");
  }

  const option = MODEL_OPTIONS.find((m) => m.id === model);

  if (option?.provider === "groq" && groqKey) {
    try {
      const message = await callGroq(withSystem, groqKey, model);
      return { message, model };
    } catch (err) {
      // Fallback to mixtral if primary fails
      if (model === "llama-3.3-70b-versatile") {
        try {
          const message = await callGroq(
            withSystem,
            groqKey,
            "mixtral-8x7b-32768",
          );
          return { message, model: "mixtral-8x7b-32768" };
        } catch {
          // fall through to FAQ
        }
      }
      const msg = err instanceof Error ? err.message : String(err);
      return { message: "", model, error: msg };
    }
  }

  if (option?.provider === "openrouter" && openRouterKey) {
    try {
      const message = await callOpenRouter(withSystem, openRouterKey, model);
      return { message, model };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return { message: "", model, error: msg };
    }
  }

  // Final fallback: FAQ mode
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  return faqModeResponse(lastUser?.content ?? "");
}

// ── FAQ Mode ─────────────────────────────────────────────────────────────────

interface FaqEntry {
  keywords: string[];
  answer: string;
  relatedQuestions?: string[];
}

const FAQ_DB: FaqEntry[] = [
  // Crop diseases
  {
    keywords: ["कीड़े", "keede", "pest", "insect", "कीट", "bug", "worm", "कीड़ा"],
    answer:
      "🐛 **कीट प्रबंधन (Pest Control)**\n\nसबसे पहले फसल की पत्तियाँ जाँचें। सामान्य उपाय:\n• नीम का तेल (5ml/लीटर पानी) — जैविक और सस्ता\n• Chlorpyrifos 20% EC — गंभीर संक्रमण में\n• तना बेधक के लिए: Carbofuran 3G दानेदार खाद\n• खेत में पीले sticky traps लगाएं\n\nबेहतर पहचान के लिए फोटो खींचकर 'फसल डॉक्टर' पेज पर जाएं।",
    relatedQuestions: ["नीम का तेल कैसे बनाएं?", "खाद कितनी डालें?"],
  },
  {
    keywords: [
      "पत्ती",
      "पत्ते",
      "leaf",
      "yellow",
      "पीला",
      "पीली",
      "yellowing",
      "झुलसा",
    ],
    answer:
      "🍃 **पत्ती पीली होना**\n\nकारण और उपाय:\n• **नाइट्रोजन की कमी**: Urea 10kg/एकड़ छिड़कें\n• **लोहे की कमी (Chlorosis)**: FeSO₄ 0.5% घोल का छिड़काव\n• **ब्लाइट रोग**: Mancozeb 75% WP — 2g/लीटर पानी\n• **पानी की कमी**: सिंचाई बढ़ाएं\n\nपत्ती का फोटो खींचकर AI से पहचान करवाएं।",
  },
  {
    keywords: ["blast", "ब्लास्ट", "blight", "झुलसा", "धब्बा", "spot", "rut"],
    answer:
      "🌾 **फसल रोग (Blast/Blight)**\n\nधान का ब्लास्ट: Tricyclazole 75% WP — 0.6g/लीटर\nगेहूं का किट्ट (Rust): Propiconazole 25% EC — 1ml/लीटर\nझुलसा (Blight): Copper Oxychloride 50% WP — 3g/लीटर\n\n⚠️ छिड़काव सुबह या शाम करें, तेज़ धूप में नहीं।",
  },
  // Fertilizer
  {
    keywords: [
      "खाद",
      "fertilizer",
      "urea",
      "यूरिया",
      "NPK",
      "DAP",
      "पोषण",
      "nutrition",
    ],
    answer:
      "🌱 **खाद/उर्वरक सलाह**\n\n**गेहूं के लिए**: N:P:K = 120:60:40 kg/हेक्टेयर\n**धान के लिए**: N:P:K = 120:60:60 kg/हेक्टेयर\n**सब्जियों के लिए**: 15:15:15 NPK compound\n\n**कब डालें?**\n• DAP — बुवाई के समय (base dose)\n• Urea — 20-25 दिन बाद (top dressing)\n• Potash — फूल/फल आने से पहले\n\n💡 मिट्टी जाँच (Soil Test) जरूर कराएं — KVK से मुफ्त होती है।",
    relatedQuestions: ["मिट्टी की जाँच कहाँ होती है?", "जैविक खाद कैसे बनाएं?"],
  },
  {
    keywords: ["जैविक", "organic", "vermi", "compost", "कम्पोस्ट", "गोबर"],
    answer:
      "♻️ **जैविक खेती / Organic Farming**\n\n**वर्मी कम्पोस्ट**: 2-3 टन/एकड़\n**गोबर खाद**: 5-8 टन/हेक्टेयर\n**नीम खली**: 200-250 kg/एकड़ (कीट और पोषण दोनों)\n**जीवामृत**: 200 लीटर/एकड़ — गाय के गोबर+मूत्र से बनता है\n\nजैविक प्रमाणीकरण के लिए APEDA से संपर्क करें।",
  },
  // Irrigation
  {
    keywords: [
      "पानी",
      "water",
      "सिंचाई",
      "irrigation",
      "drip",
      "sprinkler",
      "नहर",
    ],
    answer:
      "💧 **सिंचाई सलाह**\n\n**गेहूं**: Crown root (21 दिन), Tillering (45 दिन), Booting (65 दिन), Milking (85 दिन) — कुल 4-5 बार\n**धान**: हमेशा 5-7 cm पानी रखें, बाली आने पर ज़्यादा ज़रूरी\n**सब्जियां**: Drip irrigation सबसे अच्छा — 40% पानी बचाता है\n\n☔ **आज बारिश का पूर्वानुमान देखें** — मौसम पेज पर जाएं।",
    relatedQuestions: ["ड्रिप इरिगेशन में सब्सिडी कैसे मिलती है?"],
  },
  {
    keywords: ["drip", "ड्रिप", "sprinkler", "स्प्रिंकलर", "टपक", "सब्सिडी"],
    answer:
      "💦 **ड्रिप/स्प्रिंकलर सब्सिडी**\n\nPMKSY (PM Krishi Sinchayee Yojana) के तहत:\n• छोटे किसान: 55% सब्सिडी\n• बड़े किसान: 45% सब्सिडी\n\n**आवेदन**: अपने जिले के कृषि विभाग कार्यालय में जाएं\nया ऑनलाइन: pmksy.gov.in\n\nदस्तावेज़: आधार, भूमि रिकॉर्ड, बैंक खाता",
  },
  // Government schemes
  {
    keywords: ["PM Kisan", "pm kisan", "पीएम किसान", "₹6000", "6000"],
    answer:
      "🏛️ **PM-KISAN योजना**\n\n₹6,000/वर्ष (₹2,000 की 3 किस्तें) सभी पात्र किसानों को\n\n**पात्रता**: 2 हेक्टेयर तक भूमि वाले किसान\n**पंजीकरण**: pmkisan.gov.in या नजदीकी CSC केंद्र\n\n**स्थिति जाँचें**: pmkisan.gov.in → 'Beneficiary Status'\n📞 हेल्पलाइन: 155261 / 011-24300606",
    relatedQuestions: ["PM Kisan में नाम कैसे जोड़ें?", "किस्त नहीं आई क्या करें?"],
  },
  {
    keywords: [
      "kisan credit",
      "किसान क्रेडिट",
      "KCC",
      "loan",
      "ऋण",
      "लोन",
      "कर्ज़",
    ],
    answer:
      "💳 **किसान क्रेडिट कार्ड (KCC)**\n\n• ब्याज: सिर्फ 4% प्रति वर्ष (सरकारी सब्सिडी के बाद)\n• सीमा: ₹1.6 लाख तक बिना गारंटी\n• अवधि: 1 वर्ष (नवीनीकरण)\n\n**कैसे लें**: नजदीकी SBI, PNB, या सहकारी बैंक से\n**दस्तावेज़**: आधार, भूमि पट्टा, पासपोर्ट फोटो\n\n📞 PM Kisan Helpline: 155261",
  },
  {
    keywords: [
      "fasal bima",
      "फसल बीमा",
      "insurance",
      "बीमा",
      "PMFBY",
      "crop insurance",
    ],
    answer:
      "🛡️ **प्रधानमंत्री फसल बीमा योजना (PMFBY)**\n\n**प्रीमियम**: खरीफ: 2%, रबी: 1.5%, बागवानी: 5%\n**क्षतिपूर्ति**: प्राकृतिक आपदा, कीट, रोग से नुकसान पर\n\n**कहाँ से**: बैंक, CSC केंद्र, या pmfby.gov.in\n**अंतिम तारीख**: खरीफ के लिए जुलाई 31, रबी के लिए दिसंबर 31\n\n📞 हेल्पलाइन: 14447",
    relatedQuestions: ["क्लेम कैसे करें?", "कौन सी फसलें बीमित हैं?"],
  },
  {
    keywords: [
      "scheme",
      "योजना",
      "subsidy",
      "सब्सिडी",
      "government",
      "सरकार",
      "benefit",
    ],
    answer:
      "🏛️ **प्रमुख सरकारी योजनाएं**\n\n1. **PM-KISAN**: ₹6,000/वर्ष\n2. **PMFBY**: फसल बीमा (2% प्रीमियम)\n3. **KCC**: 4% पर कृषि ऋण\n4. **PMKSY**: ड्रिप/स्प्रिंकलर पर 55% सब्सिडी\n5. **eNAM**: ऑनलाइन मंडी\n6. **Soil Health Card**: मुफ्त मिट्टी जाँच\n7. **MKUY**: कृषि यंत्र पर 50% सब्सिडी\n\nसभी योजनाएं: kisan.gov.in",
  },
  // Weather
  {
    keywords: [
      "weather",
      "मौसम",
      "rain",
      "बारिश",
      "temperature",
      "तापमान",
      "forecast",
      "अनुमान",
    ],
    answer:
      "🌤️ **मौसम जानकारी**\n\nसटीक मौसम जानकारी के लिए **मौसम पेज** पर जाएं — वहाँ आपके स्थान का 7 दिन का पूर्वानुमान मिलेगा।\n\n**सिंचाई सलाह**: अगर कल बारिश की संभावना 60%+ है तो आज सिंचाई न करें।\n\n📱 IMD अलर्ट: mausam.imd.gov.in\n📞 IMD हेल्पलाइन: 1800-180-1717",
    relatedQuestions: ["आज बारिश होगी?", "सिंचाई कब करें?"],
  },
  // Crop calendar
  {
    keywords: [
      "calendar",
      "कैलेंडर",
      "season",
      "mौसम",
      "kharif",
      "खरीफ",
      "rabi",
      "रबी",
      "zaid",
    ],
    answer:
      "📅 **फसल कैलेंडर (Crop Calendar)**\n\n**खरीफ (June-Nov)**: धान, मक्का, ज्वार, बाजरा, सोयाबीन, कपास, मूंगफली\n**रबी (Oct-Mar)**: गेहूं, जौ, सरसों, चना, मटर, आलू\n**जायद (Mar-Jun)**: खीरा, तरबूज, खरबूज, मूंग\n\n**बुवाई का सही समय**:\n• गेहूं: नवंबर 15-30\n• धान: जून 15 - जुलाई 15\n• मक्का: जून-जुलाई",
    relatedQuestions: ["गेहूं कब बोएं?", "धान की बुवाई कब करें?"],
  },
  {
    keywords: ["wheat", "गेहूं", "gehu"],
    answer:
      "🌾 **गेहूं की खेती**\n\n**उन्नत किस्में**: HD-2967, HD-3086, PBW-343, GW-322\n**बुवाई**: नवंबर 1-30 (देर से बोने पर उपज कम)\n**बीज दर**: 100-125 kg/हेक्टेयर\n**खाद**: DAP 150kg + Urea 200kg/हेक्टेयर (2 बार)\n**सिंचाई**: 4-5 बार (Crown root से Milking तक)\n**कटाई**: मार्च-अप्रैल (जब 90% दाने पक जाएं)",
  },
  {
    keywords: ["rice", "paddy", "धान", "dhan"],
    answer:
      "🌾 **धान की खेती**\n\n**उन्नत किस्में**: Pusa Basmati 1121, MTU 7029, Swarna\n**नर्सरी**: मई-जून में\n**रोपाई**: जून 15 - जुलाई 15\n**बीज दर**: 25-30 kg/हेक्टेयर (सीधी बुवाई)\n**खाद**: N:P:K = 120:60:60 kg/हेक्टेयर\n**पानी**: 5-7 cm खड़ा पानी रखें\n**कटाई**: अक्टूबर-नवंबर",
  },
  {
    keywords: ["mandi", "मंडी", "price", "दाम", "भाव", "rate", "बेचना"],
    answer:
      "💰 **मंडी भाव / Market Prices**\n\nताज़े भाव के लिए **मंडी भाव पेज** पर जाएं — वहाँ सभी फसलों के लाइव दाम मिलते हैं।\n\n**MSP 2024-25 (न्यूनतम समर्थन मूल्य)**:\n• गेहूं: ₹2,275/quintal\n• धान: ₹2,300/quintal\n• मक्का: ₹2,225/quintal\n• सरसों: ₹5,950/quintal\n• चना: ₹5,440/quintal\n\n📞 PM Fasal Bima: 14447",
    relatedQuestions: ["अपनी फसल कहाँ बेचें?", "MSP क्या है?"],
  },
  {
    keywords: ["soil", "मिट्टी", "ph", "acid", "alkaline", "clay", "sandy"],
    answer:
      "🌍 **मिट्टी जाँच और सुधार**\n\n**Soil Health Card** — मुफ्त में KVK या कृषि विभाग से\n\n**pH सुधार**:\n• अम्लीय मिट्टी (pH<6): चूना 2-4 quintal/एकड़\n• क्षारीय मिट्टी (pH>8): जिप्सम 8-10 quintal/एकड़\n\n**सामान्य सलाह**:\n• Sandy soil: जैविक खाद ज़्यादा डालें\n• Clay soil: गहरी जुताई + vermicompost\n\n📞 KVK हेल्पलाइन: 1800-180-1551",
  },
  {
    keywords: ["hello", "नमस्ते", "hi", "helo", "hey", "कैसे", "बताओ"],
    answer:
      "🙏 **नमस्ते! मैं आपका कृषि सहायक हूं।**\n\nमैं इन विषयों में मदद कर सकता हूं:\n• 🐛 फसल रोग और कीट पहचान\n• 💧 सिंचाई और खाद सलाह\n• 💰 मंडी भाव और फसल बेचना\n• 🏛️ सरकारी योजनाएं (PM Kisan, PMFBY)\n• 📅 फसल कैलेंडर\n• 🌤️ मौसम सलाह\n\nकोई भी सवाल पूछें!",
  },
];

function faqModeResponse(userMessage: string): GroqResponse {
  const lower = userMessage.toLowerCase();

  // Search for matching FAQ entry
  for (const entry of FAQ_DB) {
    const matched = entry.keywords.some((kw) =>
      lower.includes(kw.toLowerCase()),
    );
    if (matched) {
      let answer = entry.answer;
      if (entry.relatedQuestions && entry.relatedQuestions.length > 0) {
        answer += `\n\n💡 **संबंधित सवाल**: ${entry.relatedQuestions.join(" | ")}`;
      }
      return { message: answer, model: "faq-mode", isFaqMode: true };
    }
  }

  // No match — suggest categories
  return {
    message:
      "माफ करें, इस सवाल का जवाब मुझे नहीं मिला।\n\nआप इन विषयों पर पूछ सकते हैं:\n• फसल रोग और कीट 🐛\n• खाद और सिंचाई 💧\n• PM Kisan, फसल बीमा 🏛️\n• मंडी भाव 💰\n• मौसम सलाह 🌤️\n• फसल कैलेंडर 📅\n\nया 'फसल डॉक्टर' पेज पर फोटो अपलोड करके तुरंत जवाब पाएं।",
    model: "faq-mode",
    isFaqMode: true,
  };
}
