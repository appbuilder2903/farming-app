import { InternetIdentityProvider } from "@/lib/icp";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
// import { speak } from "./lib/audio";
import { detectBrowserLanguage, setStoredLang } from "./lib/i18n";

// ─── BigInt JSON polyfill ─────────────────────────────────────────────────────
BigInt.prototype.toJSON = function () {
  return this.toString();
};

declare global {
  interface BigInt {
    toJSON(): string;
  }
}

// ─── Language auto-detection on first visit ───────────────────────────────────

function initLanguage(): void {
  try {
    const stored = localStorage.getItem("argi_lang");
    if (!stored) {
      const detected = detectBrowserLanguage();
      setStoredLang(detected);

      const RTL_CODES = new Set([
        "ur",
        "sd",
        "ks",
        "ar",
        "fa",
        "ps",
        "he",
        "dv",
      ]);
      document.documentElement.lang = detected;
      document.documentElement.dir = RTL_CODES.has(detected) ? "rtl" : "ltr";

      if (detected !== "en") {
        const LANG_NAMES: Record<string, string> = {
          hi: "हिन्दी",
          ta: "தமிழ்",
          te: "తెలుగు",
          kn: "ಕನ್ನಡ",
          bn: "বাংলা",
          gu: "ગુજરાતી",
          mr: "मराठी",
          pa: "ਪੰਜਾਬੀ",
          ml: "മലയാളം",
          or: "ଓଡ଼ିଆ",
          as: "অসমীয়া",
          ur: "اردو",
          ne: "नेपाली",
          mai: "मैथिली",
          bho: "भोजपुरी",
          sa: "संस्कृतम्",
        };
        const name = LANG_NAMES[detected];
        if (name) {
          setTimeout(() => {
            const msg =
              detected === "hi"
                ? `भाषा पहचानी: ${name}`
                : `Language detected: ${name}`;
            // speak(msg, detected, { rate: 0.85 });
          }, 1500);
        }
      }
    }
  } catch {
    // localStorage not available in some environments
  }
}

// ─── PWA Service Worker registration ─────────────────────────────────────────

function registerServiceWorker(): void {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.register("/sw.js").catch(() => {
    // SW not present — app still works
  });
}

// ─── Bootstrap ───────────────────────────────────────────────────────────────

initLanguage();
registerServiceWorker();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <InternetIdentityProvider>
      <App />
    </InternetIdentityProvider>
  </QueryClientProvider>,
);
