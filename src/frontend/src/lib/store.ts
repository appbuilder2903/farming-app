import type { MandiPrice } from "@/lib/api/mandi";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LangCode } from "./i18n";
import {
  RTL_LANGS,
  detectBrowserLanguage,
  getStoredLang,
  setStoredLang,
} from "./i18n";
import { isSupabaseConfigured } from "./supabase";
import { detectCurrencyFromCountry } from "./currency";

export type UserRole = "farmer" | "admin" | "guest";
export type ToastType = "success" | "error" | "info" | "warning";
export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP" | "JPY" | "CNY" | "AUD" | "CAD" | "SGD" | "BRL" | "MXN" | "ZAR";

export interface NetworkStatus {
  isOnline: boolean;
  connectionType: string;
  effectiveType: string;
  downlink: number;
  rtt: number;
  saveData: boolean;
}

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

export interface WeatherLocation {
  lat: number;
  lng: number;
}

interface MandiCache {
  prices: MandiPrice[];
  fetchedAt: number;
}

interface AppState {
  // Auth
  isAuthenticated: boolean;
  role: UserRole;
  userName: string;
  userPrincipal: string;
  setAuth: (role: UserRole, name: string, principal: string) => void;
  clearAuth: () => void;

  // Language
  lang: LangCode;
  setLang: (lang: LangCode) => void;

  // Currency
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;

  // Country
  country: string;
  setCountry: (country: string) => void;

  // Data Saving Mode
  dataSavingMode: boolean;
  setDataSavingMode: (enabled: boolean) => void;

  // Network Status
  networkStatus: NetworkStatus;
  setNetworkStatus: (status: NetworkStatus) => void;

  // Text Only Mode
  textOnlyMode: boolean;
  setTextOnlyMode: (enabled: boolean) => void;

  // Theme
  theme: "light" | "dark";
  toggleTheme: () => void;

  // Toasts
  toasts: Toast[];
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;

  // Sidebar
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;

  // Weather location
  weatherLocation: WeatherLocation | null;
  setWeatherLocation: (loc: WeatherLocation | null) => void;

  // Gemini API key (from localStorage)
  geminiApiKey: string;
  setGeminiApiKey: (key: string) => void;

  // Mandi prices cache
  mandiCache: MandiCache | null;
  setMandiCache: (cache: MandiCache) => void;

  // Supabase status (derived from env)
  supabaseEnabled: boolean;
  setSupabaseEnabled: (enabled: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      role: "guest",
      userName: "",
      userPrincipal: "",
      setAuth: (role, userName, userPrincipal) =>
        set({ isAuthenticated: true, role, userName, userPrincipal }),
      clearAuth: () =>
        set({
          isAuthenticated: false,
          role: "guest",
          userName: "",
          userPrincipal: "",
        }),

      lang: (() => {
        // If user has a stored preference, check if it still matches browser language
        const stored = (() => {
          try {
            return localStorage.getItem("argi_lang");
          } catch {
            return null;
          }
        })();
        
        const detected = detectBrowserLanguage();
        
        // If no stored language, or if stored language differs from browser language, use detected
        if (!stored || stored !== detected) {
          setStoredLang(detected);
          // Apply dir/lang to document immediately
          document.documentElement.lang = detected;
          document.documentElement.dir = RTL_LANGS.has(detected) ? "rtl" : "ltr";
          return detected;
        }
        
        // Use stored language
        document.documentElement.lang = stored;
        document.documentElement.dir = RTL_LANGS.has(stored) ? "rtl" : "ltr";
        return getStoredLang();
      })(),
      setLang: (lang) => set({ lang }),

      currency: (() => {
        try {
          const stored = localStorage.getItem("argi_currency");
          if (stored) return stored as CurrencyCode;
        } catch {}

        // Detect currency from country
        const detectedCountry = (() => {
          try {
            const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
            const timezoneToCountry: Record<string, string> = {
              "Asia/Kolkata": "IN",
              "America/New_York": "US",
              "America/Los_Angeles": "US",
              "Europe/London": "GB",
              "Europe/Paris": "FR",
              "Europe/Berlin": "DE",
              "Asia/Tokyo": "JP",
              "Asia/Shanghai": "CN",
              "Australia/Sydney": "AU",
              "America/Toronto": "CA",
              "Asia/Singapore": "SG",
              "America/Sao_Paulo": "BR",
              "America/Mexico_City": "MX",
              "Africa/Johannesburg": "ZA",
            };
            return timezoneToCountry[timezone] || "IN";
          } catch {
            return "IN";
          }
        })();

        const detectedCurrency = detectCurrencyFromCountry(detectedCountry);
        try {
          localStorage.setItem("argi_currency", detectedCurrency);
        } catch {}
        return detectedCurrency;
      })(),
      setCurrency: (currency) => {
        try {
          localStorage.setItem("argi_currency", currency);
        } catch {}
        set({ currency });
      },

      country: (() => {
        try {
          const stored = localStorage.getItem("argi_country");
          if (stored) return stored;
        } catch {}

        // Detect country from timezone or use default
        const detectedCountry = (() => {
          try {
            const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
            // Simple timezone to country mapping
            const timezoneToCountry: Record<string, string> = {
              "Asia/Kolkata": "IN",
              "America/New_York": "US",
              "America/Los_Angeles": "US",
              "Europe/London": "GB",
              "Europe/Paris": "FR",
              "Europe/Berlin": "DE",
              "Asia/Tokyo": "JP",
              "Asia/Shanghai": "CN",
              "Australia/Sydney": "AU",
              "America/Toronto": "CA",
              "Asia/Singapore": "SG",
              "America/Sao_Paulo": "BR",
              "America/Mexico_City": "MX",
              "Africa/Johannesburg": "ZA",
            };
            return timezoneToCountry[timezone] || "IN";
          } catch {
            return "IN";
          }
        })();

        try {
          localStorage.setItem("argi_country", detectedCountry);
        } catch {}
        return detectedCountry;
      })(),
      setCountry: (country) => {
        try {
          localStorage.setItem("argi_country", country);
        } catch {}
        set({ country });
      },

      dataSavingMode: (() => {
        try {
          const stored = localStorage.getItem("argi_data_saving");
          return stored === "true";
        } catch {}
        // Auto-enable for slow connections
        const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
        return connection ? connection.saveData || connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g' : false;
      })(),
      setDataSavingMode: (enabled) => {
        try {
          localStorage.setItem("argi_data_saving", enabled.toString());
        } catch {}
        set({ dataSavingMode: enabled });
      },

      networkStatus: {
        isOnline: navigator.onLine,
        connectionType: 'unknown',
        effectiveType: 'unknown',
        downlink: 0,
        rtt: 0,
        saveData: false,
      },
      setNetworkStatus: (networkStatus) => set({ networkStatus }),

      textOnlyMode: (() => {
        try {
          const stored = localStorage.getItem("argi_text_only");
          return stored === "true";
        } catch {}
        return false;
      })(),
      setTextOnlyMode: (enabled) => {
        try {
          localStorage.setItem("argi_text_only", enabled.toString());
        } catch {}
        set({ textOnlyMode: enabled });
      },

      theme: "light",
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === "light" ? "dark" : "light" })),

      toasts: [],
      addToast: (toast) => {
        const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
        const duration = toast.duration ?? 5000;
        setTimeout(() => {
          set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
        }, duration);
      },
      removeToast: (id) =>
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      sidebarOpen: false,
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),

      weatherLocation: null,
      setWeatherLocation: (weatherLocation) => set({ weatherLocation }),

      geminiApiKey: (() => {
        try {
          return localStorage.getItem("GEMINI_API_KEY") ?? "";
        } catch {
          return "";
        }
      })(),
      setGeminiApiKey: (key) => {
        try {
          localStorage.setItem("GEMINI_API_KEY", key);
        } catch {
          /* ignore */
        }
        set({ geminiApiKey: key });
      },

      mandiCache: null,
      setMandiCache: (mandiCache) => set({ mandiCache }),

      supabaseEnabled: isSupabaseConfigured(),
      setSupabaseEnabled: (supabaseEnabled) => set({ supabaseEnabled }),
    }),
    {
      name: "argi-app-store",
      partialize: (s) => ({
        lang: s.lang,
        currency: s.currency,
        country: s.country,
        dataSavingMode: s.dataSavingMode,
        textOnlyMode: s.textOnlyMode,
        theme: s.theme,
        isAuthenticated: s.isAuthenticated,
        role: s.role,
        userName: s.userName,
        userPrincipal: s.userPrincipal,
        weatherLocation: s.weatherLocation,
      }),
    },
  ),
);
