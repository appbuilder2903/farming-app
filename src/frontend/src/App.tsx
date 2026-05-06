import {
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Suspense, lazy } from "react";
import { Layout, MinimalLayout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { CardSkeleton } from "./components/Skeleton";

// Lazy-load pages for code splitting
const LoginPage = lazy(() => import("./pages/Login"));
const DashboardPage = lazy(() => import("./pages/Dashboard"));
const CropDiseasePage = lazy(() => import("./pages/CropDisease"));
const MandiPricesPage = lazy(() => import("./pages/MandiPrices"));
const MarketFinderPage = lazy(() => import("./pages/MarketFinder"));
const NewsPage = lazy(() => import("./pages/News"));
const AdminPage = lazy(() => import("./pages/Admin"));
const ToolRentalPage = lazy(() => import("./pages/ToolRental"));
const WeatherPage = lazy(() => import("./pages/Weather"));
const SatellitePage = lazy(() => import("./pages/Satellite"));
const SatelliteResourcesPage = lazy(() => import("./pages/SatelliteResources"));
const AgriculturalApisPage = lazy(() => import("./pages/AgriculturalApis"));
const PestIdentifierPage = lazy(() => import("./pages/PestIdentifier"));
const ChatbotPage = lazy(() => import("./pages/Chatbot"));
const CropRecommendationPage = lazy(() => import("./pages/CropRecommendation"));
const ApiHealthPage = lazy(() => import("./pages/ApiHealth"));
const AboutPage = lazy(() => import("./pages/About"));
const PrivacyPage = lazy(() => import("./pages/Privacy"));
const TermsPage = lazy(() => import("./pages/Terms"));
const ContactPage = lazy(() => import("./pages/Contact"));

function PageLoader() {
  return (
    <div className="p-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {[1, 2, 3].map((i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

function withSuspense(Component: React.ComponentType) {
  return (
    <Suspense fallback={<PageLoader />}>
      <Component />
    </Suspense>
  );
}

// Route tree
const rootRoute = createRootRoute();

const mainLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "main",
  component: Layout,
});

const minimalLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "minimal",
  component: MinimalLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => minimalLayoutRoute,
  path: "/",
  component: () => withSuspense(LoginPage),
});

const loginRoute = createRoute({
  getParentRoute: () => minimalLayoutRoute,
  path: "/login",
  component: () => withSuspense(LoginPage),
});

const dashboardRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/dashboard",
  component: () => (
    <ProtectedRoute>{withSuspense(DashboardPage)}</ProtectedRoute>
  ),
});

const cropDiseaseRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/crop-disease",
  component: () => (
    <ProtectedRoute>{withSuspense(CropDiseasePage)}</ProtectedRoute>
  ),
});

const mandiPricesRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/mandi-prices",
  component: () => (
    <ProtectedRoute>{withSuspense(MandiPricesPage)}</ProtectedRoute>
  ),
});

const marketFinderRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/market-finder",
  component: () => (
    <ProtectedRoute>{withSuspense(MarketFinderPage)}</ProtectedRoute>
  ),
});

const newsRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/news",
  component: () => <ProtectedRoute>{withSuspense(NewsPage)}</ProtectedRoute>,
});

const newsHubRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/news-hub",
  component: () => <ProtectedRoute>{withSuspense(NewsPage)}</ProtectedRoute>,
});

const adminRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/admin",
  component: () => (
    <ProtectedRoute requiredRole="admin">
      {withSuspense(AdminPage)}
    </ProtectedRoute>
  ),
});

const toolRentalRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/tool-rental",
  component: () => (
    <ProtectedRoute>{withSuspense(ToolRentalPage)}</ProtectedRoute>
  ),
});

const weatherRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/weather",
  component: () => <ProtectedRoute>{withSuspense(WeatherPage)}</ProtectedRoute>,
});

const satelliteRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/satellite",
  component: () => (
    <ProtectedRoute>{withSuspense(SatellitePage)}</ProtectedRoute>
  ),
});

const satelliteResourcesRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/satellite-resources",
  component: () => (
    <ProtectedRoute>{withSuspense(SatelliteResourcesPage)}</ProtectedRoute>
  ),
});

const agriculturalApisRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/agricultural-apis",
  component: () => (
    <ProtectedRoute>{withSuspense(AgriculturalApisPage)}</ProtectedRoute>
  ),
});

const pestIdentifierRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/pest-identifier",
  component: () => (
    <ProtectedRoute>{withSuspense(PestIdentifierPage)}</ProtectedRoute>
  ),
});

const chatbotRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/chatbot",
  component: () => <ProtectedRoute>{withSuspense(ChatbotPage)}</ProtectedRoute>,
});

const cropRecommendationRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/crop-recommendation",
  component: () => (
    <ProtectedRoute>{withSuspense(CropRecommendationPage)}</ProtectedRoute>
  ),
});

const apiHealthRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/api-health",
  component: () => (
    <ProtectedRoute requiredRole="admin">
      {withSuspense(ApiHealthPage)}
    </ProtectedRoute>
  ),
});

const aboutRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/about",
  component: () => <ProtectedRoute>{withSuspense(AboutPage)}</ProtectedRoute>,
});

const privacyRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/privacy",
  component: () => <ProtectedRoute>{withSuspense(PrivacyPage)}</ProtectedRoute>,
});

const termsRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/terms",
  component: () => <ProtectedRoute>{withSuspense(TermsPage)}</ProtectedRoute>,
});

const contactRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: "/contact",
  component: () => <ProtectedRoute>{withSuspense(ContactPage)}</ProtectedRoute>,
});

const routeTree = rootRoute.addChildren([
  minimalLayoutRoute.addChildren([indexRoute, loginRoute]),
  mainLayoutRoute.addChildren([
    dashboardRoute,
    cropDiseaseRoute,
    mandiPricesRoute,
    marketFinderRoute,
    newsRoute,
    newsHubRoute,
    adminRoute,
    toolRentalRoute,
    weatherRoute,
    satelliteRoute,
    satelliteResourcesRoute,
    agriculturalApisRoute,
    pestIdentifierRoute,
    chatbotRoute,
    cropRecommendationRoute,
    apiHealthRoute,
    aboutRoute,
    privacyRoute,
    termsRoute,
    contactRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
