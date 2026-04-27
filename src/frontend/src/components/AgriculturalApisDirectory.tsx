import React, { useEffect, useMemo, useState } from 'react';
import {
  FARMING_APIS,
  getFarmingAPICategories,
  type FarmingAPI,
} from '@/lib/api/farming-apis';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

export function AgriculturalApisDirectory() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [externalApis, setExternalApis] = useState<FarmingAPI[]>([]);
  const [isLoadingExternal, setIsLoadingExternal] = useState(false);
  const [externalError, setExternalError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 60;

  useEffect(() => {
    const externalUrl = import.meta.env.VITE_FARMING_APIS_URL;
    if (!externalUrl) return;

    let isCancelled = false;
    setIsLoadingExternal(true);
    setExternalError(null);

    fetch(externalUrl)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to fetch API catalog (${res.status})`);
        }
        return res.json() as Promise<FarmingAPI[]>;
      })
      .then((rows) => {
        if (isCancelled) return;
        if (!Array.isArray(rows)) {
          throw new Error('Invalid API catalog format');
        }
        setExternalApis(rows);
      })
      .catch((err) => {
        if (isCancelled) return;
        setExternalError(err instanceof Error ? err.message : 'Failed to load external API catalog');
      })
      .finally(() => {
        if (isCancelled) return;
        setIsLoadingExternal(false);
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  const allApis = useMemo(() => {
    if (!externalApis.length) return FARMING_APIS;

    const byId = new Map<string, FarmingAPI>();
    for (const api of FARMING_APIS) byId.set(api.id, api);

    for (const api of externalApis) {
      const safeId = api?.id?.trim();
      if (!safeId) continue;
      byId.set(safeId, api);
    }

    return Array.from(byId.values()).sort((a, b) => a.number - b.number);
  }, [externalApis]);

  const categories = useMemo(() => {
    const categorySet = new Set<string>(getFarmingAPICategories());
    for (const api of allApis) categorySet.add(api.category);
    return Array.from(categorySet).sort();
  }, [allApis]);

  const filteredAPIs = useMemo(() => {
    let results = allApis;

    if (selectedCategory) {
      results = results.filter((api) => api.category === selectedCategory);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      results = results.filter(
        (api) =>
          api.name.toLowerCase().includes(q) ||
          api.description.toLowerCase().includes(q) ||
          api.useCases.some((uc) => uc.toLowerCase().includes(q)),
      );
    }

    return results;
  }, [allApis, searchQuery, selectedCategory]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, selectedCategory]);

  const paginatedAPIs = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredAPIs.slice(start, start + pageSize);
  }, [filteredAPIs, page]);

  const totalPages = Math.max(1, Math.ceil(filteredAPIs.length / pageSize));

  const stats = useMemo(
    () => ({
      total: allApis.length,
      available: allApis.filter((a) => a.availability === 'Available').length,
      comingSoon: allApis.filter((a) => a.availability === 'Coming Soon').length,
      planned: allApis.filter((a) => a.availability === 'Planned').length,
      highIntegration: allApis.filter((a) => a.integrationLevel === 'High').length,
      indiaRelevant: allApis.filter((a) => a.relevanceToIndia === 'High').length,
    }),
    [allApis],
  );

  const getAvailabilityColor = (
    availability: 'Available' | 'Coming Soon' | 'Planned',
  ): string => {
    switch (availability) {
      case 'Available':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'Coming Soon':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'Planned':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
    }
  };

  const getIntegrationColor = (level: 'High' | 'Medium' | 'Low'): string => {
    switch (level) {
      case 'High':
        return 'text-green-700 dark:text-green-400';
      case 'Medium':
        return 'text-yellow-700 dark:text-yellow-400';
      case 'Low':
        return 'text-red-700 dark:text-red-400';
    }
  };

  return (
    <div className="w-full space-y-8 p-6">
      {/* ──────────────────────────────────────────────────────────────────────── */}
      {/* Header & Stats */}
      {/* ──────────────────────────────────────────────────────────────────────── */}
      <div className="space-y-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            🌾 Agricultural APIs Catalog
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Comprehensive collection of agriculture APIs for modern farming
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-6">
          <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Total APIs
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {stats.total}
            </div>
          </div>
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
            <div className="text-sm font-medium text-green-700 dark:text-green-400">
              Available
            </div>
            <div className="text-2xl font-bold text-green-900 dark:text-green-200">
              {stats.available}
            </div>
          </div>
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20">
            <div className="text-sm font-medium text-blue-700 dark:text-blue-400">
              Coming Soon
            </div>
            <div className="text-2xl font-bold text-blue-900 dark:text-blue-200">
              {stats.comingSoon}
            </div>
          </div>
          <div className="rounded-lg border border-purple-200 bg-purple-50 p-4 dark:border-purple-800 dark:bg-purple-900/20">
            <div className="text-sm font-medium text-purple-700 dark:text-purple-400">
              High Integration
            </div>
            <div className="text-2xl font-bold text-purple-900 dark:text-purple-200">
              {stats.highIntegration}
            </div>
          </div>
          <div className="rounded-lg border border-orange-200 bg-orange-50 p-4 dark:border-orange-800 dark:bg-orange-900/20">
            <div className="text-sm font-medium text-orange-700 dark:text-orange-400">
              India Relevant
            </div>
            <div className="text-2xl font-bold text-orange-900 dark:text-orange-200">
              {stats.indiaRelevant}
            </div>
          </div>
          <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-800 dark:bg-indigo-900/20">
            <div className="text-sm font-medium text-indigo-700 dark:text-indigo-400">
              Categories
            </div>
            <div className="text-2xl font-bold text-indigo-900 dark:text-indigo-200">
              {categories.length}
            </div>
          </div>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────── */}
      {/* Search & Filters */}
      {/* ──────────────────────────────────────────────────────────────────────── */}
      <div className="space-y-4">
        <div className="relative">
          <Input
            type="search"
            placeholder="Search APIs by name, description, or use case..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
          <svg
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('')}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              selectedCategory === ''
                ? 'bg-blue-600 text-white'
                : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
            }`}
          >
            All Categories
          </button>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-blue-600 text-white'
                  : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Results Count */}
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Showing {filteredAPIs.length} of {allApis.length} APIs
          {isLoadingExternal ? ' • Loading external catalog...' : ''}
          {externalError ? ` • ${externalError}` : ''}
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────── */}
      {/* APIs Grid */}
      {/* ──────────────────────────────────────────────────────────────────────── */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredAPIs.length > 0 ? (
          paginatedAPIs.map((api) => (
            <div
              key={api.id}
              className="rounded-lg border border-gray-200 bg-white p-5 transition-shadow hover:shadow-lg dark:border-gray-700 dark:bg-gray-800"
            >
              {/* Header: Number & Category */}
              <div className="mb-3 flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-block rounded bg-blue-100 px-2 py-1 text-xs font-bold text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                      #{api.number}
                    </span>
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      {api.category}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {api.name}
                  </h3>
                </div>
              </div>

              {/* Description */}
              <p className="mb-3 text-sm text-gray-600 dark:text-gray-300">
                {api.description}
              </p>

              {/* Use Cases */}
              <div className="mb-4">
                <div className="mb-2 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                  Use Cases
                </div>
                <div className="flex flex-wrap gap-1">
                  {api.useCases.map((useCase, idx) => (
                    <span
                      key={idx}
                      className="inline-block rounded bg-gray-100 px-2 py-1 text-xs text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                    >
                      {useCase}
                    </span>
                  ))}
                </div>
              </div>

              {/* Status & Properties */}
              <div className="space-y-2 border-t border-gray-200 pt-3 dark:border-gray-700">
                {/* Availability */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                    Status
                  </span>
                  <Badge className={getAvailabilityColor(api.availability)}>
                    {api.availability}
                  </Badge>
                </div>

                {/* Data Type */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                    Data Type
                  </span>
                  <span className="inline-block rounded bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                    {api.dataType}
                  </span>
                </div>

                {/* Integration Level */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                    Integration
                  </span>
                  <span
                    className={`text-xs font-bold ${getIntegrationColor(
                      api.integrationLevel,
                    )}`}
                  >
                    {api.integrationLevel}
                  </span>
                </div>

                {/* India Relevance */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                    India Relevance
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      api.relevanceToIndia === 'High'
                        ? 'text-green-600 dark:text-green-400'
                        : api.relevanceToIndia === 'Medium'
                          ? 'text-yellow-600 dark:text-yellow-400'
                          : 'text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {api.relevanceToIndia}
                  </span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full rounded-lg border border-gray-200 bg-gray-50 p-8 text-center dark:border-gray-700 dark:bg-gray-800">
            <p className="text-gray-600 dark:text-gray-400">
              No APIs found matching your search criteria.
            </p>
          </div>
        )}
      </div>

      {filteredAPIs.length > pageSize && (
        <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────── */}
      {/* Category Distribution Chart */}
      {/* ──────────────────────────────────────────────────────────────────────── */}
      <div className="mt-8 rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
        <h2 className="mb-6 text-lg font-semibold text-gray-900 dark:text-white">
          APIs by Category
        </h2>
        <div className="space-y-3">
          {categories.map((category) => {
            const count = allApis.filter((api) => api.category === category).length;
            const percentage = (count / allApis.length) * 100;
            return (
              <div key={category} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {category}
                  </span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {count}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────── */}
      {/* Information */}
      {/* ──────────────────────────────────────────────────────────────────────── */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20">
        <h3 className="mb-2 font-semibold text-blue-900 dark:text-blue-200">
          💡 About Agricultural APIs
        </h3>
        <p className="text-sm text-blue-800 dark:text-blue-300">
          This catalog can scale from hundreds to thousands of APIs when an external
          dataset is configured through <code>VITE_FARMING_APIS_URL</code>. APIs are organized across 9 agricultural
          domains: Weather & Climate, Soil & Land, Crop Management, Livestock, Irrigation
          & Water, Marketplace & Pricing, Finance & Insurance, Advisory & Support, and
          Analytics & Smart Farming. Each API is tagged with its status, data type,
          integration level, and relevance to Indian agriculture.
        </p>
      </div>
    </div>
  );
}
