import { useAppStore } from "@/lib/store";
import { RTL_LANGS } from "@/lib/i18n";
import { Outlet } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { AccessibilityBar } from "./AccessibilityBar";
import { BottomNav } from "./BottomNav";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { ToastContainer } from "./Toast";
import { LegalFooter } from "./LegalFooter";

export function Layout({ children }: { children?: ReactNode }) {
  const theme = useAppStore((s) => s.theme);
  const lang = useAppStore((s) => s.lang);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.setAttribute("color-scheme", theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        "content",
        theme === "dark" ? "#1a2414" : "#f5f9f5",
      );
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = RTL_LANGS.has(lang) ? "rtl" : "ltr";
  }, [lang]);

  return (
    <div
      className="flex h-screen overflow-hidden bg-background"
      data-ocid="layout.panel"
    >
      <Sidebar />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header />
        
        {/* Offline Indicator */}
        {!isOnline && (
          <div className="bg-amber-500 text-white px-4 py-2 text-sm font-medium flex items-center gap-2">
            <span>⚠️</span>
            <span>You are offline. Some features may be limited.</span>
          </div>
        )}
        
        <AccessibilityBar />

        <main
          className="flex-1 overflow-y-auto bg-background pb-[72px] lg:pb-0"
          id="main-content"
          tabIndex={-1}
        >
          {children ?? <Outlet />}
        </main>

        <LegalFooter />
        <BottomNav />
      </div>

      <ToastContainer />
    </div>
  );
}

// Also export as footer-only for the login page
export function MinimalLayout() {
  const theme = useAppStore((s) => s.theme);
  const lang = useAppStore((s) => s.lang);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = RTL_LANGS.has(lang) ? "rtl" : "ltr";
  }, [lang]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Outlet />
      <ToastContainer />
    </div>
  );
}
