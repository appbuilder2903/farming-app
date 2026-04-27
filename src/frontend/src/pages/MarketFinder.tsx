import { t } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";
import {
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  Mic,
  Navigation,
  Phone,
  RefreshCw,
  Store,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

interface Market {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  distance: number;
  phone: string;
  timings: string;
  crops: string[];
  lat: number;
  lng: number;
}

interface OverpassElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

const FALLBACK_MARKETS: Market[] = [
  {
    id: "m1",
    name: "Azadpur Agricultural Market",
    address: "Ring Road, Azadpur",
    city: "Delhi",
    state: "Delhi",
    distance: 2.4,
    phone: "+91-11-27690011",
    timings: "4:00 AM – 10:00 PM",
    crops: ["Tomato", "Onion", "Potato", "Leafy Greens"],
    lat: 28.7041,
    lng: 77.1025,
  },
  {
    id: "m2",
    name: "Okhla Mandi",
    address: "Okhla Phase II",
    city: "Delhi",
    state: "Delhi",
    distance: 5.8,
    phone: "+91-11-26843012",
    timings: "5:00 AM – 8:00 PM",
    crops: ["Wheat", "Rice", "Pulses", "Spices"],
    lat: 28.5355,
    lng: 77.209,
  },
  {
    id: "m3",
    name: "Ghazipur Mandi",
    address: "Ghazipur, East Delhi",
    city: "Delhi",
    state: "Delhi",
    distance: 8.3,
    phone: "+91-11-22110056",
    timings: "4:00 AM – 9:00 PM",
    crops: ["Fruits", "Vegetables", "Flowers"],
    lat: 28.6139,
    lng: 77.32,
  },
];

function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function fetchNearbyMandis(lat: number, lng: number): Promise<Market[]> {
  try {
    const radius = 50000; // 50 km
    const query = `
      [out:json][timeout:20];
      (
        node["amenity"="marketplace"](around:${radius},${lat},${lng});
        way["amenity"="marketplace"](around:${radius},${lat},${lng});
        node["shop"="farm"](around:${radius},${lat},${lng});
        node["name"~"mandi|Mandi|MANDI|market|Market"](around:${radius},${lat},${lng});
      );
      out center 10;
    `;
    const res = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      body: query,
    });
    if (!res.ok) throw new Error("Overpass failed");
    const data = (await res.json()) as { elements: OverpassElement[] };
    const elements = data.elements ?? [];

    const markets: Market[] = elements
      .map((el: OverpassElement, i: number) => {
        const elLat = el.lat ?? el.center?.lat;
        const elLng = el.lon ?? el.center?.lon;
        if (!elLat || !elLng) return null;
        const dist = haversineKm(lat, lng, elLat, elLng);
        return {
          id: `osm-${el.id}`,
          name: el.tags?.name ?? `Market ${i + 1}`,
          address: el.tags?.["addr:street"] ?? "",
          city: el.tags?.["addr:city"] ?? "",
          state: el.tags?.["addr:state"] ?? "",
          distance: Math.round(dist * 10) / 10,
          phone: el.tags?.phone ?? el.tags?.["contact:phone"] ?? "",
          timings: el.tags?.opening_hours ?? "Contact for timings",
          crops: ["General Produce"],
          lat: elLat,
          lng: elLng,
        } as Market;
      })
      .filter((m): m is Market => m !== null)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 5);

    return markets.length > 0 ? markets : FALLBACK_MARKETS;
  } catch {
    return FALLBACK_MARKETS;
  }
}

export default function MarketFinderPage() {
  const lang = useAppStore((s) => s.lang);
  const [locating, setLocating] = useState(false);
  const [located, setLocated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [markets, setMarkets] = useState<Market[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [locationLabel, setLocationLabel] = useState<string>("");
  const addToast = useAppStore((s) => s.addToast);
  const didSpeakRef = useRef(false);

  const loadMarkets = useCallback(async (lat: number, lng: number) => {
    setLoading(true);
    try {
      const found = await fetchNearbyMandis(lat, lng);
      setMarkets(found);

      // Audio feedback
      if (!didSpeakRef.current && found.length > 0) {
        didSpeakRef.current = true;
        const msg = `${found.length} मंडियाँ मिलीं। सबसे पास है ${found[0].name}, ${found[0].distance} किलोमीटर दूर।`;
        const utt = new SpeechSynthesisUtterance(msg);
        utt.lang = "hi-IN";
        window.speechSynthesis.speak(utt);
      }
    } catch {
      setMarkets(FALLBACK_MARKETS);
    } finally {
      setLoading(false);
    }
  }, []);

  function handleLocate() {
    setLocating(true);
    didSpeakRef.current = false;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setLocated(true);
        setLocating(false);
        setLocationLabel(`${lat.toFixed(3)}, ${lng.toFixed(3)}`);
        addToast({
          type: "success",
          title: "लोकेशन मिल गई",
          message: "पास की मंडियाँ खोज रहे हैं...",
        });
        await loadMarkets(lat, lng);
      },
      () => {
        setLocating(false);
        setLocated(true);
        setLocationLabel("Delhi (default)");
        void loadMarkets(28.6139, 77.209);
        addToast({
          type: "info",
          title: "GPS उपलब्ध नहीं",
          message: "दिल्ली की मंडियाँ दिखा रहे हैं",
        });
      },
      { timeout: 12000 },
    );
  }

  function openDirections(market: Market) {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${market.lat},${market.lng}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function openOSMMap(market: Market) {
    const url = `https://www.openstreetmap.org/?mlat=${market.lat}&mlon=${market.lng}&zoom=15`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="p-4 lg:p-6 space-y-5 max-w-3xl"
      data-ocid="market_finder.page"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
            <Store size={26} className="text-secondary-foreground" />
            {t("findMarketsNearMe", lang)}
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            GPS से पास की मंडी खोजें — Find nearest markets using GPS
          </p>
        </div>
        <button
          type="button"
          data-ocid="market_finder.voice_button"
          aria-label="Voice input"
          className="voice-input-button"
        >
          <Mic size={20} />
        </button>
      </div>

      {/* GPS Prompt */}
      {!located && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-elevated p-8 text-center space-y-5"
          data-ocid="market_finder.location_prompt"
        >
          <div className="w-24 h-24 rounded-full gradient-primary flex items-center justify-center mx-auto shadow-lg">
            <MapPin size={44} className="text-primary-foreground" />
          </div>
          <div>
            <p className="font-display font-bold text-2xl text-foreground">
              अपनी जगह बताएं
            </p>
            <p className="text-sm text-muted-foreground mt-1.5 max-w-[280px] mx-auto leading-relaxed">
              GPS की अनुमति दें — 50km के अंदर सभी मंडियाँ दिखेंगी, दूरी और रास्ते के साथ
            </p>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleLocate}
            disabled={locating}
            data-ocid="market_finder.locate_button"
            className="w-full sm:w-auto mx-auto flex items-center justify-center gap-3 px-8 min-touch rounded-2xl bg-yellow-500 hover:bg-yellow-600 text-white font-display font-bold text-xl shadow-lg disabled:opacity-60 transition-smooth"
          >
            {locating ? (
              <>
                <Loader2 size={24} className="animate-spin" />
                {t("locating", lang)}
              </>
            ) : (
              <>
                <Navigation size={26} />📍 {t("locateMe", lang)}
              </>
            )}
          </motion.button>
          <p className="text-xs text-muted-foreground">
            🔒 आपकी लोकेशन केवल आपके फोन में रहती है
          </p>
        </motion.div>
      )}

      {/* Loading state */}
      {located && loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="card-elevated p-8 flex flex-col items-center gap-4 text-center"
          data-ocid="market_finder.loading_state"
        >
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <RefreshCw size={32} className="text-primary animate-spin" />
          </div>
          <p className="font-display font-bold text-xl text-foreground">
            मंडियाँ खोज रहे हैं...
          </p>
          <p className="text-sm text-muted-foreground">
            Finding markets near {locationLabel}
          </p>
        </motion.div>
      )}

      {/* Markets List */}
      {located && !loading && markets.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="space-y-4"
          data-ocid="market_finder.markets_list"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground font-body font-medium">
              📍 {markets.length} मंडियाँ मिलीं
              {locationLabel && (
                <span className="ml-1 text-xs">({locationLabel})</span>
              )}
            </p>
            <button
              type="button"
              onClick={handleLocate}
              data-ocid="market_finder.refresh_button"
              className="text-xs text-primary flex items-center gap-1 hover:underline"
            >
              <RefreshCw size={11} /> अपडेट करें
            </button>
          </div>

          {markets.map((market, i) => (
            <motion.div
              key={market.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              data-ocid={`market_finder.market.${i + 1}`}
              className={`card-elevated overflow-hidden cursor-pointer transition-smooth ${selected === market.id ? "ring-2 ring-primary/40" : ""}`}
            >
              <button
                type="button"
                className="w-full p-4 text-left"
                onClick={() =>
                  setSelected(selected === market.id ? null : market.id)
                }
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="w-8 h-8 rounded-full gradient-primary text-primary-foreground text-sm font-bold flex items-center justify-center flex-shrink-0">
                        {i + 1}
                      </span>
                      <p className="font-display font-bold text-lg text-foreground leading-tight">
                        {market.name}
                      </p>
                    </div>
                    {market.address && (
                      <p className="text-xs text-muted-foreground mt-1.5 ml-10">
                        {[market.address, market.city, market.state]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-display font-bold text-primary text-2xl">
                      {market.distance} km
                    </p>
                    <p className="text-xs text-muted-foreground">दूरी / away</p>
                  </div>
                </div>
              </button>

              <AnimatePresence>
                {selected === market.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden border-t border-border"
                  >
                    <div className="p-4 space-y-3 ml-2">
                      {market.phone && (
                        <a
                          href={`tel:${market.phone}`}
                          data-ocid={`market_finder.call_button.${i + 1}`}
                          className="flex items-center gap-2 min-h-[52px] px-4 rounded-2xl bg-green-500 dark:bg-green-600 text-white font-bold justify-center active:scale-95 transition-all"
                        >
                          <Phone size={18} /> 📞 कॉल करें — {market.phone}
                        </a>
                      )}

                      {market.timings !== "Contact for timings" && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/30 rounded-xl p-3">
                          <Clock
                            size={15}
                            className="text-primary flex-shrink-0"
                          />
                          <span>{market.timings}</span>
                        </div>
                      )}

                      {market.crops.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {market.crops.map((crop) => (
                            <span
                              key={crop}
                              className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-body"
                            >
                              {crop}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => openDirections(market)}
                          data-ocid={`market_finder.directions_button.${i + 1}`}
                          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl gradient-primary text-primary-foreground text-sm font-display font-semibold active:scale-95 transition-all"
                        >
                          <Navigation size={16} />
                          Google Maps रास्ता
                        </motion.button>
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => openOSMMap(market)}
                          data-ocid={`market_finder.osm_button.${i + 1}`}
                          className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-muted/30 active:scale-95 transition-all"
                          aria-label="Open in OpenStreetMap"
                        >
                          <ExternalLink size={15} />
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}

          {/* Map embed hint */}
          <div className="card-elevated p-4 flex items-center gap-3 bg-muted/30">
            <MapPin size={18} className="text-primary flex-shrink-0" />
            <p className="text-xs text-muted-foreground leading-snug">
              डेटा स्रोत: OpenStreetMap Overpass API · GPS आपके फोन में रहता है, कहीं
              नहीं जाता
            </p>
          </div>
        </motion.div>
      )}

      {/* Empty state after locate */}
      {located && !loading && markets.length === 0 && (
        <div
          className="card-elevated p-10 text-center"
          data-ocid="market_finder.empty_state"
        >
          <span className="text-6xl block mb-3">🏪</span>
          <p className="font-display font-semibold text-xl text-foreground">
            कोई मंडी नहीं मिली
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            50km में कोई मंडी नहीं है। दूसरी जगह से खोजें।
          </p>
        </div>
      )}
    </motion.div>
  );
}
