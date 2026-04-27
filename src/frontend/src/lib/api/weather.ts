// ── weather.ts — Multi-source weather with fallback chain ────────────────────
// Priority: Open-Meteo (free) → OpenWeatherMap → Weatherbit → Tomorrow.io → Visual Crossing

import { withLoicProtection } from "@/lib/lowcProtection";
import type {
  HourlyBlock,
  IrrigationAlert,
  WeatherDay,
  WeatherForecast,
} from "@/types/weather";

// ── WMO weather codes ─────────────────────────────────────────────────────────
const WMO_CODES: Record<number, { description: string; emoji: string }> = {
  0: { description: "Clear sky", emoji: "☀️" },
  1: { description: "Mainly clear", emoji: "🌤️" },
  2: { description: "Partly cloudy", emoji: "⛅" },
  3: { description: "Overcast", emoji: "☁️" },
  45: { description: "Foggy", emoji: "🌫️" },
  48: { description: "Icy fog", emoji: "🌫️" },
  51: { description: "Light drizzle", emoji: "🌦️" },
  53: { description: "Moderate drizzle", emoji: "🌦️" },
  55: { description: "Dense drizzle", emoji: "🌧️" },
  61: { description: "Slight rain", emoji: "🌧️" },
  63: { description: "Moderate rain", emoji: "🌧️" },
  65: { description: "Heavy rain", emoji: "🌧️" },
  71: { description: "Slight snow", emoji: "🌨️" },
  73: { description: "Moderate snow", emoji: "❄️" },
  75: { description: "Heavy snow", emoji: "❄️" },
  80: { description: "Rain showers", emoji: "🌦️" },
  81: { description: "Moderate showers", emoji: "🌧️" },
  82: { description: "Violent showers", emoji: "⛈️" },
  95: { description: "Thunderstorm", emoji: "⛈️" },
  96: { description: "Thunderstorm with hail", emoji: "⛈️" },
  99: { description: "Heavy thunderstorm", emoji: "⛈️" },
};

function getWmo(code: number): { description: string; emoji: string } {
  return WMO_CODES[code] ?? { description: "Unknown", emoji: "🌡️" };
}

// Build hourly blocks for a given date from raw hourly arrays
function buildHourlyBlocks(
  date: string,
  times: string[],
  temps: number[],
  rainProbs: number[],
): HourlyBlock[] {
  const TARGET_HOURS = [6, 12, 18, 0];
  const blocks: HourlyBlock[] = [];
  for (const targetHour of TARGET_HOURS) {
    const isoPrefix = `${date}T${String(targetHour).padStart(2, "0")}:00`;
    const idx = times.findIndex((t) => t.startsWith(isoPrefix));
    if (idx !== -1) {
      const label =
        targetHour === 0
          ? "12:00 AM"
          : targetHour < 12
            ? `${targetHour}:00 AM`
            : targetHour === 12
              ? "12:00 PM"
              : `${targetHour - 12}:00 PM`;
      blocks.push({
        label,
        temp: Math.round(temps[idx] ?? 0),
        rainProb: Math.round(rainProbs[idx] ?? 0),
      });
    }
  }
  return blocks;
}

// ── Source 1: Open-Meteo (FREE, primary) ─────────────────────────────────────
const OPEN_METEO_BASE =
  (import.meta.env.VITE_OPEN_METEO_URL as string | undefined) ??
  "https://api.open-meteo.com/v1";

async function fetchOpenMeteo(
  lat: number,
  lng: number,
): Promise<WeatherForecast> {
  const url = `${OPEN_METEO_BASE}/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}&daily=precipitation_sum,temperature_2m_max,temperature_2m_min,weathercode&hourly=temperature_2m,precipitation_probability&forecast_days=7&timezone=auto`;
  const res = await withLoicProtection("weather", () =>
    fetch(url, { signal: AbortSignal.timeout(10000) }),
  );
  if (!res) throw new Error("Weather request blocked by rate limiter.");
  if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
  const json = await res.json();

  const {
    time: dailyTime,
    precipitation_sum,
    temperature_2m_max,
    temperature_2m_min,
    weathercode,
  } = json.daily as {
    time: string[];
    precipitation_sum: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    weathercode: number[];
  };

  const hourlyTime: string[] = json.hourly?.time ?? [];
  const hourlyTemps: number[] = json.hourly?.temperature_2m ?? [];
  const hourlyRainProbs: number[] =
    json.hourly?.precipitation_probability ?? [];

  const daily: WeatherDay[] = dailyTime.map((date, i) => {
    const precipMm = precipitation_sum[i] ?? 0;
    const wmo = getWmo(weathercode[i] ?? 0);
    const hourly =
      i === 0 && hourlyTime.length > 0
        ? buildHourlyBlocks(date, hourlyTime, hourlyTemps, hourlyRainProbs)
        : undefined;
    return {
      date,
      precipitationMm: precipMm,
      tempMin: Math.round(temperature_2m_min[i] ?? 0),
      tempMax: Math.round(temperature_2m_max[i] ?? 0),
      weatherCode: weathercode[i] ?? 0,
      irrigationSkip: precipMm > 5.0,
      weatherDescription: wmo.description,
      weatherEmoji: wmo.emoji,
      hourly: hourly && hourly.length > 0 ? hourly : undefined,
    };
  });

  return {
    locationLat: lat,
    locationLng: lng,
    fetchedAt: Date.now(),
    daily,
    source: "Open-Meteo",
  };
}

// ── Source 2: OpenWeatherMap ──────────────────────────────────────────────────
async function fetchOpenWeatherMap(
  lat: number,
  lng: number,
): Promise<WeatherForecast> {
  const key = import.meta.env.VITE_OPENWEATHER_API_KEY;
  if (!key) throw new Error("No VITE_OPENWEATHER_API_KEY");

  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lng}&appid=${key}&units=metric&cnt=56`,
    { signal: AbortSignal.timeout(10000) },
  );
  if (!res.ok) throw new Error(`OpenWeatherMap ${res.status}`);
  const json = await res.json();

  const grouped: Record<
    string,
    { temps: number[]; precip: number[]; codes: number[] }
  > = {};

  interface OWMItem {
    dt_txt?: string;
    main?: { temp?: number };
    rain?: { "3h"?: number };
    weather?: Array<{ id?: number }>;
  }

  for (const item of (json.list ?? []) as OWMItem[]) {
    const date = (item.dt_txt ?? "").slice(0, 10);
    if (!grouped[date]) grouped[date] = { temps: [], precip: [], codes: [] };
    grouped[date].temps.push(item.main?.temp ?? 20);
    grouped[date].precip.push(item.rain?.["3h"] ?? 0);
    grouped[date].codes.push(item.weather?.[0]?.id ?? 800);
  }

  // OWM weather ID → approximate WMO code
  const owmToWmo = (id: number): number => {
    if (id >= 200 && id < 300) return 95;
    if (id >= 300 && id < 400) return 51;
    if (id >= 500 && id < 510) return 61;
    if (id >= 510 && id < 600) return 80;
    if (id >= 600 && id < 700) return 71;
    if (id === 800) return 0;
    if (id === 801) return 1;
    if (id === 802) return 2;
    return 3;
  };

  const daily: WeatherDay[] = Object.entries(grouped)
    .slice(0, 7)
    .map(([date, g]) => {
      const precipMm = g.precip.reduce((a, b) => a + b, 0);
      const tempMax = Math.max(...g.temps);
      const tempMin = Math.min(...g.temps);
      const wmoCode = owmToWmo(g.codes[Math.floor(g.codes.length / 2)] ?? 800);
      const wmo = getWmo(wmoCode);
      return {
        date,
        precipitationMm: precipMm,
        tempMin: Math.round(tempMin),
        tempMax: Math.round(tempMax),
        weatherCode: wmoCode,
        irrigationSkip: precipMm > 5.0,
        weatherDescription: wmo.description,
        weatherEmoji: wmo.emoji,
      };
    });

  return {
    locationLat: lat,
    locationLng: lng,
    fetchedAt: Date.now(),
    daily,
    source: "OpenWeatherMap",
  };
}

// ── Source 3: Weatherbit ──────────────────────────────────────────────────────
async function fetchWeatherbit(
  lat: number,
  lng: number,
): Promise<WeatherForecast> {
  const key = import.meta.env.VITE_WEATHERBIT_KEY;
  if (!key) throw new Error("No VITE_WEATHERBIT_KEY");

  const res = await fetch(
    `https://api.weatherbit.io/v2.0/forecast/daily?lat=${lat}&lon=${lng}&days=7&key=${key}`,
    { signal: AbortSignal.timeout(10000) },
  );
  if (!res.ok) throw new Error(`Weatherbit ${res.status}`);
  const json = await res.json();

  interface WBDay {
    datetime?: string;
    precip?: number;
    min_temp?: number;
    max_temp?: number;
    weather?: { code?: number };
  }

  const daily: WeatherDay[] = ((json.data ?? []) as WBDay[]).map((d) => {
    const precipMm = d.precip ?? 0;
    const wmoCode = d.weather?.code ?? 800;
    const wmo = getWmo(wmoCode);
    return {
      date: d.datetime ?? "",
      precipitationMm: precipMm,
      tempMin: Math.round(d.min_temp ?? 0),
      tempMax: Math.round(d.max_temp ?? 0),
      weatherCode: wmoCode,
      irrigationSkip: precipMm > 5.0,
      weatherDescription: wmo.description,
      weatherEmoji: wmo.emoji,
    };
  });

  return {
    locationLat: lat,
    locationLng: lng,
    fetchedAt: Date.now(),
    daily,
    source: "Weatherbit",
  };
}

// ── Source 4: Tomorrow.io ─────────────────────────────────────────────────────
async function fetchTomorrowIo(
  lat: number,
  lng: number,
): Promise<WeatherForecast> {
  const key = import.meta.env.VITE_TOMORROWIO_KEY;
  if (!key) throw new Error("No VITE_TOMORROWIO_KEY");

  const res = await fetch(
    `https://api.tomorrow.io/v4/weather/forecast?location=${lat},${lng}&apikey=${key}&timesteps=1d&units=metric`,
    { signal: AbortSignal.timeout(10000) },
  );
  if (!res.ok) throw new Error(`Tomorrow.io ${res.status}`);
  const json = await res.json();

  interface TMDay {
    time?: string;
    values?: {
      precipitationSum?: number;
      temperatureMin?: number;
      temperatureMax?: number;
      weatherCodeDay?: number;
    };
  }

  const timelines =
    (
      json as {
        timelines?: { daily?: TMDay[] };
      }
    ).timelines?.daily ?? [];

  const daily: WeatherDay[] = timelines.slice(0, 7).map((d) => {
    const precipMm = d.values?.precipitationSum ?? 0;
    const wmoCode = d.values?.weatherCodeDay ?? 1000;
    // Tomorrow.io uses its own codes, map to close WMO equivalents
    const wmo = getWmo(wmoCode >= 2000 ? 95 : wmoCode >= 1100 ? 63 : 1);
    return {
      date: (d.time ?? "").slice(0, 10),
      precipitationMm: precipMm,
      tempMin: Math.round(d.values?.temperatureMin ?? 0),
      tempMax: Math.round(d.values?.temperatureMax ?? 0),
      weatherCode: wmoCode,
      irrigationSkip: precipMm > 5.0,
      weatherDescription: wmo.description,
      weatherEmoji: wmo.emoji,
    };
  });

  return {
    locationLat: lat,
    locationLng: lng,
    fetchedAt: Date.now(),
    daily,
    source: "Tomorrow.io",
  };
}

// ── Source 5: Visual Crossing ─────────────────────────────────────────────────
async function fetchVisualCrossing(
  lat: number,
  lng: number,
): Promise<WeatherForecast> {
  const key = import.meta.env.VITE_VISUAL_CROSSING_KEY;
  if (!key) throw new Error("No VITE_VISUAL_CROSSING_KEY");

  const res = await fetch(
    `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${lat},${lng}/next7days?unitGroup=metric&key=${key}&include=days&contentType=json`,
    { signal: AbortSignal.timeout(10000) },
  );
  if (!res.ok) throw new Error(`Visual Crossing ${res.status}`);
  const json = await res.json();

  interface VCDay {
    datetime?: string;
    precip?: number;
    tempmin?: number;
    tempmax?: number;
    icon?: string;
  }

  const vcIconToWmo = (icon: string): number => {
    if (icon.includes("thunder")) return 95;
    if (icon.includes("rain") || icon.includes("drizzle")) return 63;
    if (icon.includes("snow")) return 71;
    if (icon.includes("cloudy") || icon.includes("overcast")) return 3;
    if (icon.includes("partly")) return 2;
    return 0;
  };

  const days: VCDay[] = (json as { days?: VCDay[] }).days ?? [];
  const daily: WeatherDay[] = days.slice(0, 7).map((d) => {
    const precipMm = d.precip ?? 0;
    const wmoCode = vcIconToWmo(d.icon ?? "clear");
    const wmo = getWmo(wmoCode);
    return {
      date: d.datetime ?? "",
      precipitationMm: precipMm,
      tempMin: Math.round(d.tempmin ?? 0),
      tempMax: Math.round(d.tempmax ?? 0),
      weatherCode: wmoCode,
      irrigationSkip: precipMm > 5.0,
      weatherDescription: wmo.description,
      weatherEmoji: wmo.emoji,
    };
  });

  return {
    locationLat: lat,
    locationLng: lng,
    fetchedAt: Date.now(),
    daily,
    source: "Visual Crossing",
  };
}

// ── Main export: fallback chain ───────────────────────────────────────────────

export async function fetchWeather(
  lat: number,
  lng: number,
): Promise<WeatherForecast> {
  const sources = [
    () => fetchOpenMeteo(lat, lng),
    () => fetchOpenWeatherMap(lat, lng),
    () => fetchWeatherbit(lat, lng),
    () => fetchTomorrowIo(lat, lng),
    () => fetchVisualCrossing(lat, lng),
  ];

  for (const trySource of sources) {
    try {
      const result = await trySource();
      if (result.daily.length > 0) return result;
    } catch {
      // Try next source
    }
  }

  throw new Error(
    "All weather sources failed. Check your internet connection.",
  );
}

// ── Irrigation alert ──────────────────────────────────────────────────────────

export function getIrrigationAlert(forecast: WeatherForecast): IrrigationAlert {
  const today = forecast.daily[0];
  if (today?.precipitationMm > 5.0) {
    return {
      shouldSkip: true,
      reason: `Rain expected today (${today.precipitationMm.toFixed(1)} mm). Skip irrigation.`,
      rainDate: today.date,
      precipitationMm: today.precipitationMm,
    };
  }
  for (let i = 1; i <= 2; i++) {
    const day = forecast.daily[i];
    if (day?.precipitationMm > 5.0) {
      return {
        shouldSkip: true,
        reason: `Rain expected on ${new Date(day.date).toLocaleDateString("en-IN", { weekday: "long" })} (${day.precipitationMm.toFixed(1)} mm). Consider skipping today.`,
        rainDate: day.date,
        precipitationMm: day.precipitationMm,
      };
    }
  }
  return {
    shouldSkip: false,
    reason: "No rain expected. Irrigate as planned.",
  };
}
