// ─── Shared types for Crop Recommendation feature ────────────────────────────

export type SoilType =
  | "Clay"
  | "Sandy"
  | "Loamy"
  | "Black"
  | "Red"
  | "Alluvial";

export type RainfallLevel = "low" | "medium" | "high";

export type Region =
  | "North India"
  | "South India"
  | "East India"
  | "West India"
  | "Central India"
  | "Northeast India";

export type Season = "Kharif" | "Rabi" | "Zaid" | "Perennial";

export interface RecommendFormData {
  soilType: SoilType;
  rainfall: RainfallLevel;
  region: Region;
  season: Season;
  currentCrop: string;
}

export interface CropRecommendationResult {
  cropName: string;
  cropNameHindi: string;
  icon: string;
  suitabilityScore: number; // 1–100
  yieldExpectancy: string;
  reasons: string[];
  estimatedProfit?: string;
  description: string;
  waterNeeds: "Low" | "Medium" | "High";
  growthDuration: string;
}

export interface RecommendationCache {
  results: CropRecommendationResult[];
  formData: RecommendFormData;
  timestamp: number;
  sources: string[];
}

// Backend CropRecommendation type (matches backend.d.ts)
export interface BackendRecommendation {
  id: string;
  region: string;
  inputCrop: string;
  soilType: string;
  season: string;
  rainfallMm: bigint;
  recommendations: Array<{
    cropName: string;
    suitabilityScore: bigint;
    yieldExpectancy: string;
    reasons: string[];
    estimatedProfit?: string;
  }>;
  sources: string[];
  createdAt: bigint;
}
