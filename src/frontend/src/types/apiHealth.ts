export type ApiStatus = "active" | "degraded" | "inactive" | "unknown";

export type ApiCategory =
  | "weather"
  | "crop_disease"
  | "mandi_prices"
  | "satellite_soil"
  | "news_schemes"
  | "maps_location"
  | "ai_models"
  | "crop_advisory";

export interface ApiSource {
  id: string;
  name: string;
  nameHi: string;
  category: ApiCategory;
  /** Short plain-language description for farmers */
  description: string;
  descriptionHi: string;
  /** Which page(s) use this API */
  usedIn: string[];
  /** What happens if this API fails */
  fallback: string;
  /** env key needed; empty string = no key required */
  envKey: string;
  /** Base URL for health-ping or display */
  baseUrl: string;
  /** Whether this API is tracked in the backend stats */
  trackedInBackend: boolean;
}

export interface ApiHealthState {
  id: string;
  status: ApiStatus;
  lastSuccess: number | null; // epoch ms
  responseTimeMs: number | null;
  cacheAgeHours: number | null;
  errorMessage?: string;
}

export interface ApiHealthEntry extends ApiSource, ApiHealthState {}

export const CATEGORY_LABELS: Record<
  ApiCategory,
  { label: string; labelHi: string; icon: string }
> = {
  weather: { label: "Weather", labelHi: "मौसम", icon: "🌤️" },
  crop_disease: { label: "Crop & Disease", labelHi: "फसल और रोग", icon: "🌿" },
  mandi_prices: { label: "Mandi & Prices", labelHi: "मंडी भाव", icon: "📈" },
  satellite_soil: {
    label: "Satellite & Soil",
    labelHi: "सैटेलाइट और मिट्टी",
    icon: "🛰️",
  },
  news_schemes: {
    label: "News & Schemes",
    labelHi: "खबर और योजनाएं",
    icon: "📰",
  },
  maps_location: {
    label: "Maps & Location",
    labelHi: "नक्शा और स्थान",
    icon: "🗺️",
  },
  ai_models: { label: "AI Models", labelHi: "AI मॉडल", icon: "🤖" },
  crop_advisory: { label: "Crop Advisory", labelHi: "फसल सलाह", icon: "🌾" },
};
