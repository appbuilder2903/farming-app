import { useAppStore } from "@/lib/store";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Cloud,
  LayoutDashboard,
  Leaf,
  MessageCircle,
  MoreHorizontal,
  Satellite,
  Tractor,
  TrendingUp,
  Wheat,
  X,
} from "lucide-react";
import { useState } from "react";

// Feature colors per tab — used for accent glow
const FEATURE_COLORS = {
  home: "text-[oklch(0.52_0.18_145)] bg-[oklch(0.52_0.18_145_/_0.15)] shadow-[0_0_12px_oklch(0.52_0.18_145_/_0.5)]",
  crop_disease:
    "text-[oklch(0.48_0.2_140)] bg-[oklch(0.48_0.2_140_/_0.15)] shadow-[0_0_12px_oklch(0.48_0.2_140_/_0.5)]",
  mandi_prices:
    "text-[oklch(0.7_0.18_80)] bg-[oklch(0.7_0.18_80_/_0.15)] shadow-[0_0_12px_oklch(0.7_0.18_80_/_0.5)]",
  chatbot:
    "text-[oklch(0.52_0.22_290)] bg-[oklch(0.52_0.22_290_/_0.15)] shadow-[0_0_12px_oklch(0.52_0.22_290_/_0.5)]",
  crop_advice:
    "text-[oklch(0.68_0.16_145)] bg-[oklch(0.68_0.16_145_/_0.12)] shadow-[0_0_10px_oklch(0.68_0.16_145_/_0.4)]",
  weather:
    "text-[oklch(0.52_0.18_230)] bg-[oklch(0.52_0.18_230_/_0.15)] shadow-[0_0_12px_oklch(0.52_0.18_230_/_0.5)]",
  tool_rental:
    "text-[oklch(0.62_0.18_55)] bg-[oklch(0.62_0.18_55_/_0.15)] shadow-[0_0_12px_oklch(0.62_0.18_55_/_0.5)]",
  satellite:
    "text-[oklch(0.55_0.18_195)] bg-[oklch(0.55_0.18_195_/_0.15)] shadow-[0_0_12px_oklch(0.55_0.18_195_/_0.5)]",
} as const;

const PRIMARY_ITEMS = [
  {
    to: "/dashboard",
    icon: LayoutDashboard,
    ocid: "home" as keyof typeof FEATURE_COLORS,
  },
  {
    to: "/crop-disease",
    icon: Leaf,
    ocid: "crop_disease" as keyof typeof FEATURE_COLORS,
  },
  {
    to: "/mandi-prices",
    icon: TrendingUp,
    ocid: "mandi_prices" as keyof typeof FEATURE_COLORS,
  },
  {
    to: "/chatbot",
    icon: MessageCircle,
    ocid: "chatbot" as keyof typeof FEATURE_COLORS,
  },
  {
    to: "/crop-recommendation",
    icon: Wheat,
    ocid: "crop_advice" as keyof typeof FEATURE_COLORS,
  },
] as const;

const MORE_ITEMS = [
  {
    to: "/weather",
    icon: Cloud,
    ocid: "weather" as keyof typeof FEATURE_COLORS,
    label: "Weather",
    labelHi: "मौसम",
  },
  {
    to: "/satellite",
    icon: Satellite,
    ocid: "satellite" as keyof typeof FEATURE_COLORS,
    label: "Satellite",
    labelHi: "सैटेलाइट",
  },
  {
    to: "/tool-rental",
    icon: Tractor,
    ocid: "tool_rental" as keyof typeof FEATURE_COLORS,
    label: "Rental",
    labelHi: "किराया",
  },
] as const;

export function BottomNav() {
  const lang = useAppStore((s) => s.lang);
  const { location } = useRouterState();
  const [moreOpen, setMoreOpen] = useState(false);

  const isMoreActive = MORE_ITEMS.some(
    (item) =>
      location.pathname === item.to ||
      location.pathname.startsWith(`${item.to}/`),
  );

  return (
    <>
      {/* More overlay */}
      {moreOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-background/80 backdrop-blur-sm"
          onClick={() => setMoreOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setMoreOpen(false);
          }}
          role="presentation"
          data-ocid="bottom_nav.more_overlay"
        >
          <div
            className="absolute bottom-[4.75rem] inset-x-0 bg-card border-t border-border px-4 py-4"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-base font-semibold text-foreground font-display">
                {lang === "hi" ? "और फीचर" : "More Features"}
              </span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="p-2.5 rounded-full hover:bg-muted transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Close"
                data-ocid="bottom_nav.more_close_button"
              >
                <X size={20} />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {MORE_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  location.pathname === item.to ||
                  location.pathname.startsWith(`${item.to}/`);
                const colorClass = FEATURE_COLORS[item.ocid];

                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMoreOpen(false)}
                    data-ocid={`bottom_nav.${item.ocid}`}
                    className={`flex flex-col items-center gap-2 py-4 px-2 rounded-2xl transition-all min-h-[80px] justify-center ${
                      isActive
                        ? colorClass
                        : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon size={30} strokeWidth={isActive ? 2.2 : 1.8} />
                    <span className="text-xs font-body font-semibold leading-none text-center">
                      {lang === "hi" ? item.labelHi : item.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Bottom bar — icon only, 72px height */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-card border-t border-border safe-area-inset-bottom"
        aria-label="Bottom navigation"
        data-ocid="bottom_nav.panel"
      >
        <div className="flex items-stretch h-[72px]">
          {PRIMARY_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.to ||
              location.pathname.startsWith(`${item.to}/`);
            const colorClass = FEATURE_COLORS[item.ocid];

            return (
              <Link
                key={item.to}
                to={item.to}
                data-ocid={`bottom_nav.${item.ocid}`}
                aria-label={item.to.slice(1).replace(/-/g, " ")}
                className="flex-1 flex items-center justify-center transition-colors"
              >
                <div
                  className={`flex items-center justify-center w-14 h-14 rounded-2xl transition-all duration-200 ${
                    isActive ? colorClass : "text-muted-foreground"
                  }`}
                >
                  <Icon size={32} strokeWidth={isActive ? 2.3 : 1.8} />
                </div>
              </Link>
            );
          })}

          {/* More button */}
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            data-ocid="bottom_nav.more_button"
            aria-label="More navigation options"
            aria-expanded={moreOpen}
            className="flex-1 flex items-center justify-center transition-colors"
          >
            <div
              className={`flex items-center justify-center w-14 h-14 rounded-2xl transition-all duration-200 ${
                isMoreActive || moreOpen
                  ? "bg-muted text-foreground shadow-sm"
                  : "text-muted-foreground"
              }`}
            >
              <MoreHorizontal size={32} strokeWidth={moreOpen ? 2.2 : 1.8} />
            </div>
          </button>
        </div>
      </nav>
    </>
  );
}
