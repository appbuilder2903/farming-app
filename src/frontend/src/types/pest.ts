export type PestSeverity = "Mild" | "Moderate" | "Dangerous";

export interface PestDetection {
  id: string;
  pestName: string;
  confidence: number;
  severity: PestSeverity;
  treatment: string;
  organicAlternative?: string;
  imageUrl?: string;
  timestamp: number;
  source: string;
}

export interface PestResult {
  pestName: string;
  confidence: number;
  treatment: string;
  organicAlternative: string;
  severity: PestSeverity;
  source: string;
  error?: string;
}
