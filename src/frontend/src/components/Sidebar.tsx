import { t } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  Bug,
  ChevronRight,
  Cloud,
  LayoutDashboard,
  Leaf,
  MapPin,
  MessageCircle,
  Newspaper,
  Satellite,
  ShieldCheck,
  Tractor,
  TrendingUp,
  Wheat,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface NavItem {
  to: string;
  labelKey: TranslationKey;
  icon: React.ElementType;
  adminOnly?: boolean;
  accentColor: string; // Tailwind border-left color class
}

// Each feature has a distinct left-border accent color
const NAV_ITEMS: NavItem[] = [
  {
    to: "/dashboard",
    labelKey: "dashboard",
    icon: LayoutDashboard,
    accentColor: "border-l-[oklch(0.52_0.18_145)]",
  },
  {
    to: "/crop-disease",
    labelKey: "cropDisease",
    icon: Leaf,
    accentColor: "border-l-[oklch(0.48_0.22_140)]",
  },
  {
    to: "/mandi-prices",
    labelKey: "mandiPrices",
    icon: TrendingUp,
    accentColor: "border-l-[oklch(0.7_0.2_80)]",
  },
  {
    to: "/market-finder",
    labelKey: "marketFinder",
    icon: MapPin,
    accentColor: "border-l-[oklch(0.62_0.18_55)]",
  },
  {
    to: "/tool-rental",
    labelKey: "toolRental",
    icon: Tractor,
    accentColor: "border-l-[oklch(0.65_0.2_50)]",
  },
  {
    to: "/weather",
    labelKey: "weather",
    icon: Cloud,
    accentColor: "border-l-[oklch(0.52_0.2_230)]",
  },
  {
    to: "/news-hub",
    labelKey: "news",
    icon: Newspaper,
    accentColor: "border-l-[oklch(0.55_0.18_200)]",
  },
  {
    to: "/crop-recommendation",
    labelKey: "cropAdvice",
    icon: Wheat,
    accentColor: "border-l-[oklch(0.6_0.18_145)]",
  },
  {
    to: "/satellite",
    labelKey: "satellite",
    icon: Satellite,
    accentColor: "border-l-[oklch(0.55_0.18_195)]",
  },
  {
    to: "/pest-identifier",
    labelKey: "pestIdentifier",
    icon: Bug,
    accentColor: "border-l-[oklch(0.55_0.22_25)]",
  },
  {
    to: "/chatbot",
    labelKey: "aiChat",
    icon: MessageCircle,
    accentColor: "border-l-[oklch(0.52_0.22_290)]",
  },
  {
    to: "/admin",
    labelKey: "admin",
    icon: ShieldCheck,
    adminOnly: true,
    accentColor: "border-l-[oklch(0.55_0.18_25)]",
  },
  {
    to: "/api-health",
    labelKey: "dataSources",
    icon: Activity,
    adminOnly: true,
    accentColor: "border-l-[oklch(0.55_0.18_195)]",
  },
];

function NavItemLink({
  item,
  onNavigate,
}: { item: NavItem; onNavigate: () => void }) {
  const { lang } = useAppStore();
  const { location } = useRouterState();
  const isActive =
    location.pathname === item.to ||
    location.pathname.startsWith(`${item.to}/`);
  const Icon = item.icon;

  return (
    <Link
      to={item.to}
      data-ocid={`nav.${item.labelKey}`}
      onClick={onNavigate}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-body transition-smooth group border-l-4 ${item.accentColor} ${
        isActive
          ? "bg-sidebar-primary/15 text-sidebar-primary font-semibold border-opacity-100"
          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground border-transparent"
      }`}
    >
      <Icon
        size={24}
        className={`flex-shrink-0 transition-transform duration-200 group-hover:scale-110 ${
          isActive ? "text-sidebar-primary" : ""
        }`}
      />
      <span className="flex-1 truncate">{t(item.labelKey, lang)}</span>
      {isActive && (
        <ChevronRight size={14} className="text-sidebar-primary opacity-60" />
      )}
    </Link>
  );
}

export function Sidebar() {
  const { role, sidebarOpen, setSidebarOpen } = useAppStore();
  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.adminOnly || role === "admin",
  );

  const sidebarContent = (
    <nav className="flex flex-col h-full" aria-label="Main navigation">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-5 border-b border-sidebar-border">
        <img
          src="/logo.jpg"
          alt="cropwis.ai logo"
          className="w-9 h-9 rounded-lg object-cover flex-shrink-0"
        />
        <div className="min-w-0">
          <p className="font-display font-bold text-base text-sidebar-foreground leading-tight truncate">
            cropwis.ai
          </p>
          <p className="text-xs text-muted-foreground truncate">
            Smart Data Farming
          </p>
        </div>
      </div>

      {/* Nav Items */}
      <div className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        {visibleItems.map((item) => (
          <NavItemLink
            key={item.to}
            item={item}
            onNavigate={() => setSidebarOpen(false)}
          />
        ))}
      </div>

      {/* Footer badge */}
      <div className="px-4 pb-4 pt-2 border-t border-sidebar-border">
        <div className="gradient-subtle rounded-md px-3 py-2">
          <p className="text-xs font-body text-muted-foreground">
            🌾 Powered by AI • 200+ Languages
          </p>
        </div>
      </div>
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="hidden lg:flex flex-col w-60 shrink-0 bg-sidebar border-r border-sidebar-border h-screen sticky top-0"
        data-ocid="sidebar.panel"
      >
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden fixed inset-0 z-40 bg-foreground/30 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
              data-ocid="sidebar.overlay"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              data-ocid="sidebar.drawer"
              className="lg:hidden fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border shadow-elevated"
            >
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                data-ocid="sidebar.close_button"
                className="absolute top-3 right-3 p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                aria-label="Close sidebar"
              >
                <X size={20} />
              </button>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
