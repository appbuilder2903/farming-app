export type FarmHealthScore = "Poor" | "Fair" | "Good" | "Excellent";

export interface NdviData {
  ndvi: number;
  healthScore: FarmHealthScore;
  soilMoisture?: number;
  source: string;
  timestamp: number;
  lat?: number;
  lng?: number;
}

export interface SatelliteResult {
  ndviData: NdviData;
  recommendations: string[];
  irrigationAdvice?: string;
  error?: string;
}
