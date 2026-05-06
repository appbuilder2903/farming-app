import { useAppStore } from "@/lib/store";
import { Clock, Trash2, Search } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

interface QueryHistoryItem {
  id: string;
  query: string;
  response: string;
  timestamp: number;
  type: 'crop-disease' | 'weather' | 'market' | 'general';
}

export function QueryHistory() {
  const lang = useAppStore((s) => s.lang);
  const [history, setHistory] = useState<QueryHistoryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const content = {
    en: {
      title: "Query History",
      subtitle: "Your recent agricultural queries",
      search: "Search history...",
      empty: "No history yet",
      clearAll: "Clear All",
      cropDisease: "Crop Disease",
      weather: "Weather",
      market: "Market",
      general: "General",
      timeAgo: {
        justNow: "Just now",
        minutes: "minutes ago",
        hours: "hours ago",
        days: "days ago"
      }
    },
    hi: {
      title: "क्वेरी इतिहास",
      subtitle: "आपकी हाल की कृषि संबंधित क्वेरी",
      search: "इतिहास खोजें...",
      empty: "अभी तक कोई इतिहास नहीं",
      clearAll: "सभी साफ करें",
      cropDisease: "फसल रोग",
      weather: "मौसम",
      market: "बाजार",
      general: "सामान्य",
      timeAgo: {
        justNow: "अभी अभी",
        minutes: "मिनट पहले",
        hours: "घंटे पहले",
        days: "दिन पहले"
      }
    },
    ta: {
      title: "வினவல் வரலாறு",
      subtitle: "உங்களின் அண்மையிலான வேளாண்மை வினவல்கள்",
      search: "வரலாற்றைத் தேடு...",
      empty: "இன்னும் வரலாறு இல்லை",
      clearAll: "அனைத்தையும் அழி",
      cropDisease: "பயிர் நோய்",
      weather: "வானிலை",
      market: "சந்தை",
      general: "பொது",
      timeAgo: {
        justNow: "இப்போது",
        minutes: "நிமிடங்களுக்கு முன்",
        hours: "மணிநேரங்களுக்கு முன்",
        days: "நாட்களுக்கு முன்"
      }
    }
  };

  const c = content[lang as keyof typeof content] || content.en;

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    try {
      const stored = localStorage.getItem('argi_query_history');
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load query history:', error);
    }
  };

  const saveHistory = (newHistory: QueryHistoryItem[]) => {
    try {
      localStorage.setItem('argi_query_history', JSON.stringify(newHistory));
      setHistory(newHistory);
    } catch (error) {
      console.error('Failed to save query history:', error);
    }
  };

  const addToHistory = (query: string, response: string, type: QueryHistoryItem['type']) => {
    const newItem: QueryHistoryItem = {
      id: Date.now().toString(),
      query,
      response,
      timestamp: Date.now(),
      type
    };

    const newHistory = [newItem, ...history].slice(0, 50); // Keep last 50 items
    saveHistory(newHistory);
  };

  const clearHistory = () => {
    saveHistory([]);
  };

  const deleteItem = (id: string) => {
    const newHistory = history.filter(item => item.id !== id);
    saveHistory(newHistory);
  };

  const formatTimeAgo = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return c.timeAgo.justNow as string;
    if (minutes < 60) return `${minutes} ${c.timeAgo.minutes as string}`;
    if (hours < 24) return `${hours} ${c.timeAgo.hours as string}`;
    return `${days} ${c.timeAgo.days as string}`;
  };

  const getTypeColor = (type: QueryHistoryItem['type']) => {
    switch (type) {
      case 'crop-disease': return 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/20';
      case 'weather': return 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-950/20';
      case 'market': return 'text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-950/20';
      default: return 'text-gray-600 bg-gray-50 dark:text-gray-400 dark:bg-gray-950/20';
    }
  };

  const getTypeLabel = (type: QueryHistoryItem['type']) => {
    return c[type as keyof typeof c] || c.general;
  };

  const filteredHistory = history.filter(item =>
    item.query.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.response.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Make addToHistory available globally
  useEffect(() => {
    (window as any).addToQueryHistory = addToHistory;
  }, [history]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
            <Clock size={24} />
            {c.title}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">{c.subtitle}</p>
        </div>
        
        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20 rounded-lg transition-colors"
          >
            <Trash2 size={16} />
            {c.clearAll}
          </button>
        )}
      </div>

      {/* Search */}
      {history.length > 0 && (
        <div className="relative">
          <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={c.search}
            className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-background focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      )}

      {/* History List */}
      {filteredHistory.length === 0 ? (
        <div className="card-elevated p-8 text-center">
          <Clock size={48} className="mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">{c.empty}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredHistory.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="card-elevated p-4 space-y-3"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(item.type)}`}>
                      {getTypeLabel(item.type)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatTimeAgo(item.timestamp)}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div>
                      <p className="text-sm font-medium text-foreground">Q: {item.query}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">A: {item.response}</p>
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={() => deleteItem(item.id)}
                  className="p-1 text-muted-foreground hover:text-red-600 transition-colors flex-shrink-0 ml-2"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
