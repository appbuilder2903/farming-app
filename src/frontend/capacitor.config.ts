import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "ai.agri.app",
  appName: "cropwis.ai",
  webDir: "dist",
  server: {
    androidScheme: "https",
    allowNavigation: ["identity.ic0.app", "*.ic0.app"]
  },
};

export default config;
