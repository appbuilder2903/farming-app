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

export type UserRole = "farmer" | "admin" | "guest";
export type ToastType = "success" | "error" | "info" | "warning";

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
        // If user has a stored preference, honour it exactly
        const stored = (() => {
          try {
            return localStorage.getItem("argi_lang");
          } catch {
            return null;
          }
        })();
        if (stored) return getStoredLang();

        // First visit — auto-detect from browser/keyboard language
        const detected = detectBrowserLanguage();
        // Persist so subsequent loads skip detection
        setStoredLang(detected);
        // Apply dir/lang to document immediately (mirrors LanguageSwitcher behaviour)
        document.documentElement.lang = detected;
        document.documentElement.dir = RTL_LANGS.has(detected) ? "rtl" : "ltr";
        return detected;
      })(),
      setLang: (lang) => set({ lang }),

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
