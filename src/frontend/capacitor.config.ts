import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "ai.cropwis.app",
  appName: "cropwis.ai",
  webDir: "dist",
  server: {
    androidScheme: "https",
  },
};

export default config;
