// Backend service layer — wraps IC actor calls with typed interfaces
// The backend.d.ts has empty interface for now; these methods will be wired
// when the backend canister is deployed with the full schema.

import { isRateLimited } from "./lowcProtection";

// ─── Global backend write rate limiter ───────────────────────────────────────

/**
 * Guards any backend mutation (non-query) call against excessive writes.
 * Allows at most 30 writes per minute per logical key (usually the function
 * name). Returns `true` if the call should proceed, `false` if blocked.
 *
 * Usage: call this at the top of every `mutationFn` before invoking actor.
 *
 * @example
 *   if (!checkBackendWriteAllowed("addDetection")) {
 *     throw new Error("#RateLimitExceeded");
 *   }
 */
export function checkBackendWriteAllowed(fnName: string): boolean {
  return !isRateLimited(fnName, 30, 60_000);
}

export interface UserProfilePublic {
  principal: string;
  name: string;
  role: "farmer" | "admin" | "guest";
  village?: string;
  state?: string;
  phone?: string;
  createdAt: bigint;
}

export interface DetectionEntry {
  id: string;
  cropName: string;
  diseaseName: string;
  confidence: number;
  treatment: string;
  imageUrl?: string;
  timestamp: bigint;
}

export interface PriceRecord {
  marketId: string;
  marketName: string;
  crop: string;
  price: number;
  unit: string;
  date: string;
  trend: "up" | "down" | "stable";
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  category: "schemes" | "weather" | "markets" | "pest" | "general";
  source: string;
  publishedAt: string;
  url?: string;
}

export interface AdminStats {
  farmerCount: number;
  detectionCount: number;
  todayCount: number;
  anomalyCount: number;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// Chat types
export interface ChatMessage {
  role: "user" | "bot";
  content: string;
  timestamp?: number;
}

export interface ChatResponse {
  message: string;
  model: string;
  error?: string;
}

// Satellite / NDVI types
export interface NdviResult {
  ndvi: number;
  healthScore: string;
  soilMoisture?: number;
  source: string;
  error?: string;
}

// Pest detection types
export interface PestResult {
  pestName: string;
  confidence: number;
  treatment: string;
  organicAlternative: string;
  severity: string;
  source: string;
  error?: string;
}

export interface PestDetectionEntry {
  id: string;
  pestName: string;
  confidence: number;
  severity: string;
  treatment: string;
  imageUrl?: string;
  timestamp: bigint;
}

// Crop Recommendation types
export interface CropRecommendationEntry {
  id: string;
  soilType: string;
  season: string;
  rainfall: string;
  state?: string;
  topCrop: string;
  score: number;
  timestamp: bigint;
}

// API Health types
export interface ApiHealthEntry {
  apiKey: string;
  successCount: number;
  errorCount: number;
  lastSuccess?: bigint;
  lastError?: bigint;
}

export interface ApiHealthReport {
  entries: ApiHealthEntry[];
  generatedAt: bigint;
}

// Re-export domain types for convenience
export type { WeatherForecast, WeatherDay, IrrigationAlert } from "@/types/weather";
export type { RentalListing, RentalBooking, EquipmentCategory } from "@/types/rental";

export interface CropDiagnosis {
  diseaseName: string;
  confidence: number;
  severity: "low" | "medium" | "high" | "critical";
  aiResult: string;
  treatmentNotes: string;
  medicineRecommendation: string;
  fertilizerRecommendation: string;
  timestamp: number;
}

