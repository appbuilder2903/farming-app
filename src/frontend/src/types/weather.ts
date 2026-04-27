export interface HourlyBlock {
  label: string; // e.g. "06:00"
  temp: number;
  rainProb: number; // %
}

export interface WeatherDay {
  date: string; // YYYY-MM-DD
  precipitationMm: number;
  tempMin: number;
  tempMax: number;
  weatherCode: number;
  irrigationSkip: boolean;
  weatherDescription: string;
  weatherEmoji: string;
  hourly?: HourlyBlock[]; // real hourly data for today
}

export interface WeatherForecast {
  locationLat: number;
  locationLng: number;
  fetchedAt: number; // ms timestamp
  daily: WeatherDay[];
  source?: string; // which provider delivered this data
}

export interface IrrigationAlert {
  shouldSkip: boolean;
  reason: string;
  rainDate?: string;
  precipitationMm?: number;
}
