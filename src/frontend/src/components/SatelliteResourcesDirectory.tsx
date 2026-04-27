import { useMemo, useState } from 'react';
import {
  getAvailableCategories,
  getSatelliteSourcesByType,
  searchSatelliteSources,
  type SatelliteSource,
  SATELLITE_DATA_SOURCES,
} from '@/lib/api/satellite-sources';
import { useAppStore } from '@/lib/store';
import {
  ExternalLink,
  Gauge,
  Globe,
  Lock,
  MapPin,
  RefreshCw,
  Search,
  Unlock,
} from 'lucide-react';

export function SatelliteResourcesDirectory() {
  const { lang } = useAppStore();
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const isHindi = lang === 'hi';

  // Translations
  const t = {
    title: isHindi ? 'उपग्रह निगरानी संसाधन' : 'Satellite Monitoring Resources',
    subtitle: isHindi
      ? '50+ भारत में फसल निगरानी के लिए उपग्रह प्लेटफॉर्म और डेटा स्रोत'
      : '50+ Satellite platforms and data sources for crop monitoring in India',
    search: isHindi ? 'खोजें...' : 'Search...',
    allTypes: isHindi ? 'सभी प्रकार' : 'All Types',
    allCategories: isHindi ? 'सभी श्रेणियां' : 'All Categories',
    filterByType: isHindi ? 'प्रकार से फ़िल्टर करें' : 'Filter by Type',
    filterByCategory: isHindi ? 'श्रेणी से फ़िल्टर करें' : 'Filter by Category',
    resolution: isHindi ? 'रिज़ॉल्यूशन' : 'Resolution',
    coverage: isHindi ? 'कवरेज' : 'Coverage',
    updateFreq: isHindi ? 'अपडेट' : 'Update Frequency',
    freeAccess: isHindi ? 'मुफ्त पहुंच' : 'Free Access',
    apiAvailable: isHindi ? 'API उपलब्ध' : 'API Available',
    visit: isHindi ? 'यहाँ जाएं' : 'Visit Resource',
    noResults: isHindi ? 'कोई परिणाम नहीं' : 'No results found',
    primary: isHindi ? 'प्राथमिक' : 'Primary Missions',
    analytics: isHindi ? 'विश्लेषण' : 'Analytics Platforms',
    viewer: isHindi ? 'दर्शक' : 'Viewers',
    regional: isHindi ? 'क्षेत्रीय' : 'Regional',
    external: isHindi ? 'बाहरी' : 'External',
  };

  const types: { value: string; label: string; count: number }[] = [
    {
      value: 'primary',
      label: t.primary,
      count: getSatelliteSourcesByType('primary').length,
    },
    {
      value: 'analytics',
      label: t.analytics,
      count: getSatelliteSourcesByType('analytics').length,
    },
    {
      value: 'viewer',
      label: t.viewer,
      count: getSatelliteSourcesByType('viewer').length,
    },
    {
      value: 'regional',
      label: t.regional,
      count: getSatelliteSourcesByType('regional').length,
    },
    {
      value: 'external',
      label: t.external,
      count: getSatelliteSourcesByType('external').length,
    },
  ];

  const categories = useMemo(() => getAvailableCategories(), []);

  const filteredSources = useMemo(() => {
    let filtered = SATELLITE_DATA_SOURCES;

    if (selectedType) {
      filtered = filtered.filter((s) => s.type === selectedType);
    }

    if (selectedCategory) {
      filtered = filtered.filter((s) => s.categories.includes(selectedCategory));
    }

    if (searchQuery) {
      filtered = searchSatelliteSources(searchQuery);
    }

    return filtered;
  }, [selectedType, selectedCategory, searchQuery]);

  return (
    <div className="w-full bg-gradient-to-br from-green-50 to-blue-50 dark:from-green-950/20 dark:to-blue-950/20">
      <div className="mx-auto max-w-7xl px-4 py-12">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
            {t.title}
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">
            {t.subtitle}
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder={t.search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-gray-700 placeholder-gray-500 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          {/* Type Filter */}
          <div>
            <h3 className="mb-3 font-semibold text-gray-700 dark:text-gray-300">
              {t.filterByType}
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedType(null)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  selectedType === null
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300'
                }`}
              >
                {t.allTypes}
              </button>
              {types.map((type) => (
                <button
                  key={type.value}
                  onClick={() => setSelectedType(type.value)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    selectedType === type.value
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300'
                  }`}
                >
                  {type.label} ({type.count})
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <h3 className="mb-3 font-semibold text-gray-700 dark:text-gray-300">
              {t.filterByCategory}
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  selectedCategory === null
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300'
                }`}
              >
                {t.allCategories}
              </button>
              {categories.slice(0, 6).map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    selectedCategory === category
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Grid */}
        {filteredSources.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredSources.map((source) => (
              <SatelliteSourceCard key={source.id} source={source} />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 py-12 text-center dark:border-gray-600 dark:bg-gray-800">
            <p className="text-gray-600 dark:text-gray-400">{t.noResults}</p>
          </div>
        )}

        {/* Stats Footer */}
        <div className="mt-12 rounded-lg bg-white p-6 shadow-lg dark:bg-gray-800">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={<Globe className="h-6 w-6" />}
              label={isHindi ? 'कुल स्रोत' : 'Total Sources'}
              value={SATELLITE_DATA_SOURCES.length}
            />
            <StatCard
              icon={<Unlock className="h-6 w-6" />}
              label={isHindi ? 'मुफ्त संसाधन' : 'Free Resources'}
              value={SATELLITE_DATA_SOURCES.filter((s) => s.freeAccess).length}
            />
            <StatCard
              icon={<RefreshCw className="h-6 w-6" />}
              label={isHindi ? 'API उपलब्ध' : 'API Available'}
              value={SATELLITE_DATA_SOURCES.filter((s) => s.apiAvailable).length}
            />
            <StatCard
              icon={<MapPin className="h-6 w-6" />}
              label={isHindi ? 'भारत केंद्रित' : 'India-Focused'}
              value={SATELLITE_DATA_SOURCES.filter((s) => s.region === 'India')
                .length}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function SatelliteSourceCard({ source }: { source: SatelliteSource }) {
  return (
    <div className="flex flex-col rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-lg dark:border-gray-700 dark:bg-gray-800">
      {/* Header */}
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">
            {source.name}
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {source.description}
          </p>
        </div>
      </div>

      {/* Badges */}
      <div className="mb-4 flex flex-wrap gap-2">
        {source.freeAccess && (
          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
            <Unlock className="h-3 w-3" />
            Free
          </span>
        )}
        {source.apiAvailable && (
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
            <Gauge className="h-3 w-3" />
            API
          </span>
        )}
        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-300">
          {source.type}
        </span>
      </div>

      {/* Details */}
      <div className="mb-4 space-y-2 text-sm">
        {source.resolution && (
          <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
            <span>Resolution:</span>
            <span className="font-medium text-gray-900 dark:text-white">
              {source.resolution}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
          <span>Coverage:</span>
          <span className="font-medium text-gray-900 dark:text-white">
            {source.coverage}
          </span>
        </div>
        <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
          <span>Update:</span>
          <span className="font-medium text-gray-900 dark:text-white">
            {source.updateFrequency}
          </span>
        </div>
      </div>

      {/* Categories */}
      <div className="mb-4 flex flex-wrap gap-1">
        {source.categories.map((cat) => (
          <span
            key={cat}
            className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-700 dark:bg-gray-700 dark:text-gray-300"
          >
            {cat}
          </span>
        ))}
      </div>

      {/* Link Button */}
      <a
        href={source.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-auto inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 font-medium text-white transition hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800"
      >
        Visit
        <ExternalLink className="h-4 w-4" />
      </a>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="text-center">
      <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
        {icon}
      </div>
      <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
    </div>
  );
}
