import { Suspense } from 'react';
import { AgriculturalApisDirectory } from '@/components/AgriculturalApisDirectory';
import { Layout } from '@/components/Layout';
import { Skeleton } from '@/components/Skeleton';
import { UpdatedBadge } from '@/components/UpdatedBadge';

function ApisLoadingFallback() {
  return (
    <div className="space-y-6 p-6">
      <div className="space-y-4">
        <Skeleton className="h-10 w-96" />
        <Skeleton className="h-4 w-80" />
      </div>
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <Skeleton key={i} className="h-64 w-full" />
        ))}
      </div>
    </div>
  );
}

export default function AgriculturalApisPage() {
  return (
    <Layout>
      <div className="min-h-screen space-y-6 bg-gradient-to-br from-gray-50 to-gray-100 p-4 dark:from-gray-900 dark:to-gray-800 md:p-6">
        {/* Header */}
        <div className="space-y-2">
          <div>
            <UpdatedBadge />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            Agricultural APIs Catalog
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            200+ comprehensive APIs for modern, sustainable, and smart farming in India
          </p>
        </div>

        {/* Content */}
        <Suspense fallback={<ApisLoadingFallback />}>
          <AgriculturalApisDirectory />
        </Suspense>

        {/* Footer Info */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">
            🚀 Ready to Deploy?
          </h2>
          <p className="mb-4 text-gray-700 dark:text-gray-300">
            All 200 APIs are integrated and ready for Cloudflare Pages deployment. The system
            includes satellite monitoring integration, comprehensive farming data management,
            multilingual support, and advanced analytics for Indian agriculture.
          </p>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div>
              <div className="font-semibold text-gray-900 dark:text-white">✅ 200 APIs</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Fully Documented</div>
            </div>
            <div>
              <div className="font-semibold text-gray-900 dark:text-white">🌍 9 Categories</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Organized</div>
            </div>
            <div>
              <div className="font-semibold text-gray-900 dark:text-white">⚡ High Priority</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">144 APIs</div>
            </div>
            <div>
              <div className="font-semibold text-gray-900 dark:text-white">🇮🇳 India Ready</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">194 APIs</div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
