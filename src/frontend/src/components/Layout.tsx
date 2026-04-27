import { useAppStore } from "@/lib/store";
import { Outlet } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { AccessibilityBar } from "./AccessibilityBar";
import { BottomNav } from "./BottomNav";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { ToastContainer } from "./Toast";

export function Layout({ children }: { children?: ReactNode }) {
  const theme = useAppStore((s) => s.theme);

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

  return (
    <div
      className="flex h-screen overflow-hidden bg-background"
      data-ocid="layout.panel"
    >
      <Sidebar />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header />
        <AccessibilityBar />

        <main
          className="flex-1 overflow-y-auto bg-background pb-[72px] lg:pb-0"
          id="main-content"
          tabIndex={-1}
        >
          {children ?? <Outlet />}
        </main>

        <BottomNav />
      </div>

      <ToastContainer />
    </div>
  );
}

// Also export as footer-only for the login page
export function MinimalLayout() {
  const theme = useAppStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Outlet />
      <ToastContainer />
    </div>
  );
}
