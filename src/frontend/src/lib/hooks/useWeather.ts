import { fetchWeather, getIrrigationAlert } from "@/lib/api/weather";
import { useAppStore } from "@/lib/store";
import type { IrrigationAlert, WeatherForecast } from "@/types/weather";
import { useCallback, useEffect, useState } from "react";

const SESSION_KEY = "argi_weather_cache";
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

interface CachedWeather {
  forecast: WeatherForecast;
  lat: number;
  lng: number;
  fetchedAt: number;
}

function getSessionCache(lat: number, lng: number): WeatherForecast | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as CachedWeather;
    // Allow 0.01 degree tolerance (~1 km)
    if (Math.abs(c.lat - lat) > 0.01 || Math.abs(c.lng - lng) > 0.01)
      return null;
    if (Date.now() - c.fetchedAt > CACHE_TTL_MS) return null;
    return c.forecast;
  } catch {
    return null;
  }
}

function setSessionCache(lat: number, lng: number, forecast: WeatherForecast) {
  try {
    const c: CachedWeather = { forecast, lat, lng, fetchedAt: Date.now() };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(c));
  } catch {
    // ignore
  }
}

interface WeatherState {
  forecast: WeatherForecast | null;
  loading: boolean;
  error: string | null;
  irrigationAlert: IrrigationAlert | null;
  refetch: () => void;
}

export function useWeather(): WeatherState {
  const { weatherLocation } = useAppStore();
  const [forecast, setForecast] = useState<WeatherForecast | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [irrigationAlert, setIrrigationAlert] =
    useState<IrrigationAlert | null>(null);

  const load = useCallback(async (lat: number, lng: number) => {
    // Check cache first (2G friendly)
    const cached = getSessionCache(lat, lng);
    if (cached) {
      setForecast(cached);
      setIrrigationAlert(getIrrigationAlert(cached));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWeather(lat, lng);
      setForecast(data);
      setIrrigationAlert(getIrrigationAlert(data));
      setSessionCache(lat, lng, data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load weather");
    } finally {
      setLoading(false);
    }
  }, []);

  const refetch = useCallback(() => {
    if (weatherLocation) {
      // Clear cache to force fresh fetch
      try {
        sessionStorage.removeItem(SESSION_KEY);
      } catch {
        /* ignore */
      }
      void load(weatherLocation.lat, weatherLocation.lng);
    } else {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          void load(pos.coords.latitude, pos.coords.longitude);
        },
        () =>
          setError("Location access denied. Enable location to see weather."),
        { timeout: 10000 },
      );
    }
  }, [weatherLocation, load]);

  useEffect(() => {
    if (weatherLocation) {
      void load(weatherLocation.lat, weatherLocation.lng);
    } else if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          void load(pos.coords.latitude, pos.coords.longitude);
        },
        () => {
          // Fallback: use New Delhi for demo
          void load(28.6139, 77.209);
        },
        { timeout: 8000 },
      );
    }
  }, [weatherLocation, load]);

  return { forecast, loading, error, irrigationAlert, refetch };
}
