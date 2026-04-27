import { UpdatedBadge } from "@/components/UpdatedBadge";
import { SatelliteResourcesDirectory } from "@/components/SatelliteResourcesDirectory";
import { Layout } from "@/components/Layout";

export default function SatelliteResourcesPage() {
  return (
    <Layout>
      <div className="min-h-screen bg-white dark:bg-gray-900">
        {/* Header */}
        <div className="border-b border-gray-200 bg-gradient-to-br from-green-50 to-blue-50 px-4 py-8 dark:border-gray-800 dark:from-green-950/30 dark:to-blue-950/30">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  📡 Satellite Data Sources
                </h1>
                <p className="mt-2 text-gray-600 dark:text-gray-400">
                  Complete directory of 50+ satellite platforms and data sources for crop monitoring in India
                </p>
              </div>
              <UpdatedBadge />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="py-8">
          <SatelliteResourcesDirectory />
        </div>

        {/* Information Section */}
        <div className="border-t border-gray-200 bg-gray-50 px-4 py-12 dark:border-gray-800 dark:bg-gray-800">
          <div className="mx-auto max-w-4xl">
            <h2 className="mb-6 text-2xl font-bold text-gray-900 dark:text-white">
              About These Resources
            </h2>
            <div className="space-y-4 text-gray-700 dark:text-gray-300">
              <p>
                These satellite monitoring resources provide comprehensive coverage for agricultural decision-making in India and globally. From free government platforms like Bhuvan to commercial analytics services, these sources offer real-time crop health monitoring, yield prediction, and precision agriculture insights.
              </p>
              <h3 className="mt-6 font-semibold text-gray-900 dark:text-white">
                Key Features:
              </h3>
              <ul className="list-inside list-disc space-y-2">
                <li>
                  <strong>Primary Satellites:</strong> Direct satellite data from ISRO, ESA Sentinel, NASA Landsat, and commercial providers
                </li>
                <li>
                  <strong>Analytics Platforms:</strong> AI-powered crop analysis and vegetation indices (NDVI)
                </li>
                <li>
                  <strong>Government Systems:</strong> Indian government initiatives (FASAL, NADAMS, CHAMAN, KISAN)
                </li>
                <li>
                  <strong>Real-time Viewers:</strong> Interactive maps like Zoom Earth, Google Earth, and Bhuvan
                </li>
                <li>
                  <strong>Integration-ready:</strong> Many sources offer APIs for programmatic access
                </li>
              </ul>
              <h3 className="mt-6 font-semibold text-gray-900 dark:text-white">
                Use Cases:
              </h3>
              <ul className="list-inside list-disc space-y-2">
                <li>Village-level crop mapping and coverage estimation</li>
                <li>Field-level health monitoring and stress detection</li>
                <li>Irrigation and drainage assessment</li>
                <li>Drought and flood monitoring</li>
                <li>Soil moisture and nutrient analysis</li>
                <li>Yield forecasting and crop insurance</li>
                <li>Precision agriculture and farm optimization</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
