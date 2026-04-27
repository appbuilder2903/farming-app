import type { ApiHealthReport } from "@/backend";
import type {
  ApiCategory,
  ApiHealthEntry,
  ApiHealthState,
  ApiSource,
  ApiStatus,
} from "@/types/apiHealth";

// Re-export the backend ApiHealthReport type as BackendApiStats for ApiHealth.tsx
export type BackendApiStats = ApiHealthReport;

// ─── Master catalogue of all API sources ────────────────────────────────────

export const API_CATALOGUE: ApiSource[] = [
  // WEATHER
  {
    id: "open_meteo",
    name: "Open-Meteo",
    nameHi: "Open-Meteo",
    category: "weather",
    description: "Free 7-day weather forecast — no API key needed",
    descriptionHi: "7 दिन का मुफ्त मौसम पूर्वानुमान — कोई चाबी नहीं चाहिए",
    usedIn: ["Weather & Irrigation"],
    fallback: "Shows last cached forecast with timestamp",
    envKey: "",
    baseUrl: "https://api.open-meteo.com",
    trackedInBackend: true,
  },
  {
    id: "openweathermap",
    name: "OpenWeatherMap",
    nameHi: "OpenWeatherMap",
    category: "weather",
    description: "Real-time weather data for your village",
    descriptionHi: "आपके गांव के लिए असली-समय मौसम डेटा",
    usedIn: ["Weather & Irrigation", "Dashboard"],
    fallback: "Falls back to Open-Meteo",
    envKey: "VITE_OPENWEATHER_KEY",
    baseUrl: "https://api.openweathermap.org",
    trackedInBackend: true,
  },
  {
    id: "imd",
    name: "IMD (India Met Dept)",
    nameHi: "IMD (भारत मौसम विभाग)",
    category: "weather",
    description: "Official Indian government weather alerts and warnings",
    descriptionHi: "सरकारी भारतीय मौसम चेतावनियां",
    usedIn: ["Weather & Irrigation"],
    fallback: "Open-Meteo used as backup",
    envKey: "VITE_IMD_KEY",
    baseUrl: "https://imdpune.gov.in",
    trackedInBackend: false,
  },
  {
    id: "weatherbit",
    name: "Weatherbit",
    nameHi: "Weatherbit",
    category: "weather",
    description: "Hourly forecasts and historical weather data",
    descriptionHi: "प्रति घंटा और पुराना मौसम डेटा",
    usedIn: ["Weather & Irrigation"],
    fallback: "Open-Meteo used as backup",
    envKey: "VITE_WEATHERBIT_KEY",
    baseUrl: "https://api.weatherbit.io",
    trackedInBackend: false,
  },
  {
    id: "visual_crossing",
    name: "Visual Crossing",
    nameHi: "Visual Crossing",
    category: "weather",
    description: "15-day forecasts with crop-specific weather analysis",
    descriptionHi: "15 दिन का पूर्वानुमान और फसल मौसम विश्लेषण",
    usedIn: ["Weather & Irrigation"],
    fallback: "Open-Meteo used as backup",
    envKey: "VITE_VISUAL_CROSSING_KEY",
    baseUrl: "https://weather.visualcrossing.com",
    trackedInBackend: false,
  },
  {
    id: "agromonitoring",
    name: "AgroMonitoring",
    nameHi: "AgroMonitoring",
    category: "weather",
    description: "Farm-specific weather data combined with satellite imagery",
    descriptionHi: "खेत-विशिष्ट मौसम डेटा और सैटेलाइट तस्वीरें",
    usedIn: ["Satellite & Soil Health"],
    fallback: "SoilGrids data shown instead",
    envKey: "VITE_AGROMONITORING_KEY",
    baseUrl: "https://agromonitoring.com/api",
    trackedInBackend: false,
  },
  {
    id: "tomorrow_io",
    name: "Tomorrow.io",
    nameHi: "Tomorrow.io",
    category: "weather",
    description: "Hyperlocal minute-by-minute weather for your field",
    descriptionHi: "आपके खेत के लिए मिनट-दर-मिनट मौसम",
    usedIn: ["Weather & Irrigation"],
    fallback: "Open-Meteo used as backup",
    envKey: "VITE_TOMORROW_IO_KEY",
    baseUrl: "https://api.tomorrow.io",
    trackedInBackend: false,
  },

  // CROP & DISEASE
  {
    id: "gemini_flash",
    name: "Gemini 2.5 Flash",
    nameHi: "Gemini 2.5 Flash",
    category: "crop_disease",
    description: "Google AI that identifies crop diseases from your photo",
    descriptionHi: "Google AI जो आपकी फोटो से फसल रोग पहचानता है",
    usedIn: ["Crop Doctor", "Pest Identifier"],
    fallback: "OpenRouter fallback model used",
    envKey: "VITE_GEMINI_KEY",
    baseUrl: "https://generativelanguage.googleapis.com",
    trackedInBackend: true,
  },
  {
    id: "crop_health",
    name: "Crop.Health (Kindwise)",
    nameHi: "Crop.Health",
    category: "crop_disease",
    description:
      "Specialist AI — detects 288 crop diseases across 23 crop types",
    descriptionHi: "विशेषज्ञ AI — 23 फसलों में 288 रोग पहचानता है",
    usedIn: ["Crop Doctor"],
    fallback: "Gemini Flash used as backup",
    envKey: "VITE_CROPHEALTH_KEY",
    baseUrl: "https://crop.kindwise.com/api",
    trackedInBackend: true,
  },
  {
    id: "plantnet",
    name: "PlantNet",
    nameHi: "PlantNet",
    category: "crop_disease",
    description: "Identifies plants and early disease signs from leaf photos",
    descriptionHi: "पत्तियों की फोटो से पौधे और रोग के शुरुआती लक्षण पहचानता है",
    usedIn: ["Crop Doctor", "Pest Identifier"],
    fallback: "Gemini Flash used as backup",
    envKey: "VITE_PLANTNET_KEY",
    baseUrl: "https://my-api.plantnet.org",
    trackedInBackend: false,
  },
  {
    id: "inaturalist",
    name: "iNaturalist",
    nameHi: "iNaturalist",
    category: "crop_disease",
    description: "Global community database of plants, pests and insects",
    descriptionHi: "पौधों, कीटों और कीड़ों का वैश्विक डेटाबेस",
    usedIn: ["Pest Identifier"],
    fallback: "CABI database used as backup",
    envKey: "",
    baseUrl: "https://api.inaturalist.org",
    trackedInBackend: false,
  },
  {
    id: "cabi",
    name: "CABI Crop Protection",
    nameHi: "CABI फसल संरक्षण",
    category: "crop_disease",
    description: "Scientific pest and disease treatment database",
    descriptionHi: "कीट और रोग उपचार का वैज्ञानिक डेटाबेस",
    usedIn: ["Pest Identifier", "Crop Doctor"],
    fallback: "Local treatment database shown",
    envKey: "VITE_CABI_KEY",
    baseUrl: "https://www.cabi.org/api",
    trackedInBackend: false,
  },
  {
    id: "plant_id",
    name: "Plant.id",
    nameHi: "Plant.id",
    category: "crop_disease",
    description: "AI-powered plant identification and health assessment",
    descriptionHi: "AI से पौधे की पहचान और स्वास्थ्य जांच",
    usedIn: ["Crop Doctor"],
    fallback: "Gemini Flash used as backup",
    envKey: "VITE_PLANT_ID_KEY",
    baseUrl: "https://api.plant.id",
    trackedInBackend: false,
  },

  // MANDI & PRICES
  {
    id: "agmarknet",
    name: "Agmarknet (data.gov.in)",
    nameHi: "Agmarknet (data.gov.in)",
    category: "mandi_prices",
    description:
      "Official government live prices from 3,000+ mandis across India",
    descriptionHi: "सरकारी लाइव मंडी भाव — भारत की 3,000+ मंडियां",
    usedIn: ["Mandi Prices", "Dashboard"],
    fallback: "Last cached prices shown with age label",
    envKey: "VITE_DATA_GOV_KEY",
    baseUrl: "https://api.data.gov.in",
    trackedInBackend: true,
  },
  {
    id: "enam",
    name: "eNAM (National Agri Market)",
    nameHi: "eNAM (राष्ट्रीय कृषि बाजार)",
    category: "mandi_prices",
    description:
      "Live electronic trading prices from national agriculture markets",
    descriptionHi: "राष्ट्रीय कृषि बाजार से लाइव व्यापारिक भाव",
    usedIn: ["Mandi Prices"],
    fallback: "Agmarknet data shown instead",
    envKey: "VITE_ENAM_KEY",
    baseUrl: "https://enam.gov.in/api",
    trackedInBackend: false,
  },
  {
    id: "world_bank_commodity",
    name: "World Bank Commodity",
    nameHi: "विश्व बैंक वस्तु मूल्य",
    category: "mandi_prices",
    description: "Global commodity prices and price trend forecasts",
    descriptionHi: "वैश्विक वस्तु मूल्य और मूल्य प्रवृत्ति पूर्वानुमान",
    usedIn: ["Mandi Prices"],
    fallback: "Agmarknet data shown instead",
    envKey: "",
    baseUrl: "https://api.worldbank.org/v2",
    trackedInBackend: false,
  },
  {
    id: "fao_giews",
    name: "FAO GIEWS",
    nameHi: "FAO GIEWS",
    category: "mandi_prices",
    description: "UN Food and Agriculture global food price monitoring",
    descriptionHi: "संयुक्त राष्ट्र खाद्य कृषि वैश्विक खाद्य मूल्य निगरानी",
    usedIn: ["Mandi Prices"],
    fallback: "World Bank data shown instead",
    envKey: "",
    baseUrl: "https://fpma.fao.org/giews/food-prices",
    trackedInBackend: false,
  },
  {
    id: "quandl",
    name: "Quandl / Nasdaq Data",
    nameHi: "Quandl / Nasdaq Data",
    category: "mandi_prices",
    description: "Commodity futures prices for wheat, rice, soybean and more",
    descriptionHi: "गेहूं, चावल, सोयाबीन आदि के वायदा मूल्य",
    usedIn: ["Mandi Prices"],
    fallback: "Agmarknet data shown instead",
    envKey: "VITE_QUANDL_KEY",
    baseUrl: "https://data.nasdaq.com/api",
    trackedInBackend: false,
  },
  {
    id: "apeda",
    name: "APEDA",
    nameHi: "APEDA",
    category: "mandi_prices",
    description: "Government export prices for agricultural produce",
    descriptionHi: "कृषि उत्पादों के सरकारी निर्यात मूल्य",
    usedIn: ["Mandi Prices"],
    fallback: "Agmarknet data shown instead",
    envKey: "VITE_APEDA_KEY",
    baseUrl: "https://apeda.gov.in/api",
    trackedInBackend: false,
  },

  // SATELLITE & SOIL
  {
    id: "farmonaut",
    name: "Farmonaut",
    nameHi: "Farmonaut",
    category: "satellite_soil",
    description:
      "Satellite images of your farm — shows green health and dry zones",
    descriptionHi: "आपके खेत की सैटेलाइट तस्वीरें — हरे और सूखे क्षेत्र दिखाता है",
    usedIn: ["Satellite & Soil Health"],
    fallback: "SoilGrids data shown instead",
    envKey: "VITE_FARMONAUT_KEY",
    baseUrl: "https://farmonaut.com/api",
    trackedInBackend: true,
  },
  {
    id: "soilgrids",
    name: "SoilGrids (ISRIC)",
    nameHi: "SoilGrids (ISRIC)",
    category: "satellite_soil",
    description: "Global soil data — pH, nutrients, texture for any location",
    descriptionHi: "वैश्विक मिट्टी डेटा — pH, पोषक तत्व, किसी भी स्थान के लिए",
    usedIn: ["Satellite & Soil Health"],
    fallback: "OpenLandMap data shown instead",
    envKey: "",
    baseUrl: "https://rest.isric.org",
    trackedInBackend: false,
  },
  {
    id: "openlandmap",
    name: "OpenLandMap",
    nameHi: "OpenLandMap",
    category: "satellite_soil",
    description: "Open soil and climate data for farmland analysis",
    descriptionHi: "खेती की जमीन के लिए खुला मिट्टी और जलवायु डेटा",
    usedIn: ["Satellite & Soil Health"],
    fallback: "SoilGrids used as backup",
    envKey: "",
    baseUrl: "https://openlandmap.org/api",
    trackedInBackend: false,
  },
  {
    id: "nasa_earthdata",
    name: "NASA EarthData",
    nameHi: "NASA EarthData",
    category: "satellite_soil",
    description: "NASA satellite images — free for farmers worldwide",
    descriptionHi: "NASA सैटेलाइट तस्वीरें — दुनिया भर के किसानों के लिए मुफ्त",
    usedIn: ["Satellite & Soil Health"],
    fallback: "Farmonaut data shown instead",
    envKey: "VITE_NASA_EARTHDATA_KEY",
    baseUrl: "https://earthdata.nasa.gov",
    trackedInBackend: false,
  },
  {
    id: "isro_bhuvan",
    name: "ISRO Bhuvan",
    nameHi: "ISRO भुवन",
    category: "satellite_soil",
    description:
      "India-specific satellite data from Indian Space Research Organisation",
    descriptionHi: "भारतीय अंतरिक्ष अनुसंधान संगठन से भारत-विशिष्ट सैटेलाइट डेटा",
    usedIn: ["Satellite & Soil Health"],
    fallback: "NASA EarthData shown instead",
    envKey: "VITE_ISRO_BHUVAN_KEY",
    baseUrl: "https://bhuvan.nrsc.gov.in/api",
    trackedInBackend: false,
  },
  {
    id: "sentinel_hub",
    name: "Sentinel Hub",
    nameHi: "Sentinel Hub",
    category: "satellite_soil",
    description:
      "EU Copernicus satellite data for crop health monitoring (NDVI)",
    descriptionHi: "फसल स्वास्थ्य निगरानी के लिए EU Copernicus सैटेलाइट डेटा",
    usedIn: ["Satellite & Soil Health"],
    fallback: "Farmonaut data shown instead",
    envKey: "VITE_SENTINEL_HUB_KEY",
    baseUrl: "https://services.sentinel-hub.com",
    trackedInBackend: false,
  },

  // NEWS & SCHEMES
  {
    id: "newsapi",
    name: "NewsAPI",
    nameHi: "NewsAPI",
    category: "news_schemes",
    description: "Latest agriculture news from 80,000+ sources worldwide",
    descriptionHi: "दुनिया भर के 80,000+ स्रोतों से नवीनतम कृषि समाचार",
    usedIn: ["News & Schemes"],
    fallback: "GNEWS data shown instead",
    envKey: "VITE_NEWSAPI_KEY",
    baseUrl: "https://newsapi.org/v2",
    trackedInBackend: true,
  },
  {
    id: "gnews",
    name: "GNEWS",
    nameHi: "GNEWS",
    category: "news_schemes",
    description: "Real-time news search including Hindi and regional languages",
    descriptionHi: "हिंदी और क्षेत्रीय भाषाओं सहित रीयल-टाइम समाचार खोज",
    usedIn: ["News & Schemes"],
    fallback: "PIB RSS shown instead",
    envKey: "VITE_GNEWS_KEY",
    baseUrl: "https://gnews.io/api",
    trackedInBackend: false,
  },
  {
    id: "pib_rss",
    name: "PIB RSS Feed",
    nameHi: "PIB RSS फीड",
    category: "news_schemes",
    description:
      "Official Government of India press releases and scheme announcements",
    descriptionHi: "भारत सरकार की आधिकारिक प्रेस विज्ञप्तियां और योजना घोषणाएं",
    usedIn: ["News & Schemes"],
    fallback: "Cached news articles shown",
    envKey: "",
    baseUrl: "https://pib.gov.in/RssMain.aspx",
    trackedInBackend: false,
  },
  {
    id: "mygov_rss",
    name: "MyGov RSS",
    nameHi: "MyGov RSS",
    category: "news_schemes",
    description: "Government scheme updates directly from mygov.in",
    descriptionHi: "mygov.in से सीधे सरकारी योजना अपडेट",
    usedIn: ["News & Schemes"],
    fallback: "PIB RSS shown instead",
    envKey: "",
    baseUrl: "https://www.mygov.in",
    trackedInBackend: false,
  },
  {
    id: "kisan_suvidha",
    name: "Kisan Suvidha",
    nameHi: "किसान सुविधा",
    category: "news_schemes",
    description:
      "Government farmer helpline data — crop prices, weather, dealers",
    descriptionHi: "सरकारी किसान हेल्पलाइन डेटा — फसल भाव, मौसम, डीलर",
    usedIn: ["News & Schemes", "Dashboard"],
    fallback: "Agmarknet prices shown instead",
    envKey: "VITE_KISAN_SUVIDHA_KEY",
    baseUrl: "https://kisansuvidha.gov.in/api",
    trackedInBackend: false,
  },

  // MAPS & LOCATION
  {
    id: "osm_nominatim",
    name: "OpenStreetMap Nominatim",
    nameHi: "OpenStreetMap Nominatim",
    category: "maps_location",
    description: "Free map search — find your village or mandi location",
    descriptionHi: "मुफ्त मानचित्र खोज — अपना गांव या मंडी ढूंढें",
    usedIn: ["Market Finder", "Weather"],
    fallback: "GPS coordinates used directly",
    envKey: "",
    baseUrl: "https://nominatim.openstreetmap.org",
    trackedInBackend: false,
  },
  {
    id: "openroute",
    name: "OpenRouteService",
    nameHi: "OpenRouteService",
    category: "maps_location",
    description: "Free route and distance calculation to nearby mandis",
    descriptionHi: "पास की मंडियों तक मुफ्त रास्ता और दूरी गणना",
    usedIn: ["Market Finder"],
    fallback: "Straight-line distance calculated instead",
    envKey: "VITE_OPENROUTE_KEY",
    baseUrl: "https://api.openrouteservice.org",
    trackedInBackend: false,
  },
  {
    id: "geoapify",
    name: "Geoapify",
    nameHi: "Geoapify",
    category: "maps_location",
    description: "Find nearby places — markets, agri shops, storage facilities",
    descriptionHi: "पास की जगहें ढूंढें — बाजार, कृषि दुकानें, भंडारण",
    usedIn: ["Market Finder"],
    fallback: "OpenStreetMap Nominatim used instead",
    envKey: "VITE_GEOAPIFY_KEY",
    baseUrl: "https://api.geoapify.com",
    trackedInBackend: false,
  },
  {
    id: "overpass_api",
    name: "Overpass API",
    nameHi: "Overpass API",
    category: "maps_location",
    description:
      "Search OpenStreetMap for any tagged location — mandis, warehouses",
    descriptionHi: "किसी भी टैग की गई जगह — मंडी, गोदाम ढूंढें",
    usedIn: ["Market Finder"],
    fallback: "Nominatim search used instead",
    envKey: "",
    baseUrl: "https://overpass-api.de/api",
    trackedInBackend: false,
  },

  // AI MODELS
  {
    id: "groq_llama",
    name: "Groq (Llama 3.3 70B)",
    nameHi: "Groq (Llama 3.3 70B)",
    category: "ai_models",
    description:
      "World's fastest AI — answers your farming questions in Hindi and English",
    descriptionHi: "दुनिया का सबसे तेज AI — हिंदी और अंग्रेजी में खेती के सवाल जवाब",
    usedIn: ["Farmer Chatbot"],
    fallback: "OpenRouter fallback model used",
    envKey: "VITE_GROQ_KEY",
    baseUrl: "https://api.groq.com/openai",
    trackedInBackend: true,
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    nameHi: "OpenRouter",
    category: "ai_models",
    description: "Access to 50+ AI models including Claude, Llama and Mistral",
    descriptionHi: "Claude, Llama और Mistral सहित 50+ AI मॉडल तक पहुंच",
    usedIn: ["Farmer Chatbot", "Crop Doctor"],
    fallback: "Gemini Flash used as backup",
    envKey: "VITE_OPENROUTER_KEY",
    baseUrl: "https://openrouter.ai/api",
    trackedInBackend: false,
  },
  {
    id: "perplexity",
    name: "Perplexity AI",
    nameHi: "Perplexity AI",
    category: "ai_models",
    description:
      "AI that searches the internet and gives you up-to-date answers",
    descriptionHi: "AI जो इंटरनेट खोजता है और आपको ताज़ा जानकारी देता है",
    usedIn: ["Farmer Chatbot", "News & Schemes"],
    fallback: "Groq/Gemini used as backup",
    envKey: "VITE_PERPLEXITY_KEY",
    baseUrl: "https://api.perplexity.ai",
    trackedInBackend: false,
  },
  {
    id: "bhashini",
    name: "Bhashini (Govt India)",
    nameHi: "भाषिणी (भारत सरकार)",
    category: "ai_models",
    description:
      "Free Indian government voice and language translation service",
    descriptionHi: "मुफ्त भारत सरकार की आवाज़ और भाषा अनुवाद सेवा",
    usedIn: ["All Pages — Voice & Translation"],
    fallback: "Google Translate used instead",
    envKey: "VITE_BHASHINI_KEY",
    baseUrl: "https://bhashini.gov.in/api",
    trackedInBackend: false,
  },
  {
    id: "indictrans2",
    name: "IndicTrans2 (AI4Bharat)",
    nameHi: "IndicTrans2 (AI4Bharat)",
    category: "ai_models",
    description:
      "Best Indian language translation — all 22 scheduled languages",
    descriptionHi: "सबसे अच्छा भारतीय भाषा अनुवाद — सभी 22 अनुसूचित भाषाएं",
    usedIn: ["All Pages — Translation"],
    fallback: "Google Translate used instead",
    envKey: "VITE_INDICTRANS2_KEY",
    baseUrl: "https://ai4bharat.iitm.ac.in/api",
    trackedInBackend: false,
  },
  {
    id: "eden_ai",
    name: "Eden AI",
    nameHi: "Eden AI",
    category: "ai_models",
    description:
      "Multi-provider AI hub — automatic fallback across AI services",
    descriptionHi: "मल्टी-प्रोवाइडर AI हब — AI सेवाओं में स्वचालित बैकअप",
    usedIn: ["Crop Doctor", "Pest Identifier"],
    fallback: "Direct Gemini Flash used instead",
    envKey: "VITE_EDEN_AI_KEY",
    baseUrl: "https://api.edenai.run/v2",
    trackedInBackend: false,
  },

  // CROP ADVISORY
  {
    id: "fao_gaez",
    name: "FAO GAEZ",
    nameHi: "FAO GAEZ",
    category: "crop_advisory",
    description:
      "UN crop suitability maps — which crops grow best in your area",
    descriptionHi: "UN फसल उपयुक्तता मानचित्र — आपके क्षेत्र में कौन सी फसल सबसे अच्छी",
    usedIn: ["Crop Advisory"],
    fallback: "General planting calendar shown",
    envKey: "",
    baseUrl: "https://gaez.fao.org/api",
    trackedInBackend: false,
  },
  {
    id: "cgiar",
    name: "CGIAR DataVerse",
    nameHi: "CGIAR DataVerse",
    category: "crop_advisory",
    description: "International crop research data — yields, climate impacts",
    descriptionHi: "अंतरराष्ट्रीय फसल अनुसंधान डेटा — उपज, जलवायु प्रभाव",
    usedIn: ["Crop Advisory"],
    fallback: "ICRISAT data shown instead",
    envKey: "",
    baseUrl: "https://dataverse.cgiar.org/api",
    trackedInBackend: false,
  },
  {
    id: "openfarm",
    name: "OpenFarm API",
    nameHi: "OpenFarm API",
    category: "crop_advisory",
    description: "Free crop growing guides — when to plant, water, harvest",
    descriptionHi: "मुफ्त फसल उगाने की गाइड — कब लगाएं, पानी दें, काटें",
    usedIn: ["Crop Advisory"],
    fallback: "Local growing calendar shown",
    envKey: "",
    baseUrl: "https://openfarm.cc/api/v1",
    trackedInBackend: false,
  },
  {
    id: "icrisat",
    name: "ICRISAT Open Data",
    nameHi: "ICRISAT Open Data",
    category: "crop_advisory",
    description:
      "Dryland crop research data for India — millets, sorghum, groundnut",
    descriptionHi: "भारत के लिए सूखी भूमि फसल अनुसंधान डेटा",
    usedIn: ["Crop Advisory"],
    fallback: "CGIAR data shown instead",
    envKey: "",
    baseUrl: "https://data.icrisat.org/api",
    trackedInBackend: false,
  },
  {
    id: "irri",
    name: "IRRI DataVerse",
    nameHi: "IRRI DataVerse",
    category: "crop_advisory",
    description:
      "International rice research data — best practices for paddy farmers",
    descriptionHi:
      "अंतरराष्ट्रीय चावल अनुसंधान डेटा — धान किसानों के लिए सर्वोत्तम प्रथाएं",
    usedIn: ["Crop Advisory"],
    fallback: "OpenFarm guides shown instead",
    envKey: "",
    baseUrl: "https://dataverse.irri.org/api",
    trackedInBackend: false,
  },
];

// ─── Derive health state for each API ───────────────────────────────────────

function getEnvKeyPresent(envKey: string): boolean {
  if (!envKey) return true; // no key needed = always available
  try {
    const val = (import.meta.env as Record<string, string>)[envKey];
    return !!(val && val.trim().length > 0);
  } catch {
    return false;
  }
}

function deriveStatus(
  api: ApiSource,
  report: ApiHealthReport | null,
): ApiStatus {
  const hasKey = getEnvKeyPresent(api.envKey);
  if (!hasKey) return "inactive";

  if (api.trackedInBackend && report) {
    const stat = report.statuses.find((s) => s.apiName === api.id);
    if (!stat) return "unknown";
    if (!stat.isActive) return "inactive";
    if (Number(stat.errorCount) > 0) return "degraded";
    return "active";
  }

  // Not tracked in backend — infer from key presence
  return hasKey ? "active" : "inactive";
}

export interface ApiHealthSummary {
  entries: ApiHealthEntry[];
  activeCount: number;
  inactiveCount: number;
  degradedCount: number;
  totalCount: number;
  generatedAt: number;
}

export function buildApiHealthEntries(
  report: ApiHealthReport | null,
  nowMs: number = Date.now(),
): ApiHealthSummary {
  const entries: ApiHealthEntry[] = API_CATALOGUE.map((api) => {
    const status = deriveStatus(api, report);
    const stat = report?.statuses.find((s) => s.apiName === api.id);

    const lastSuccessMs = stat?.lastSuccessAt
      ? Number(stat.lastSuccessAt) / 1_000_000
      : null;
    const lastSuccess =
      lastSuccessMs && lastSuccessMs > 0 ? lastSuccessMs : null;
    const cacheAgeHours = lastSuccess
      ? (nowMs - lastSuccess) / (1000 * 60 * 60)
      : null;
    const responseTimeMs =
      stat?.avgResponseMs && Number(stat.avgResponseMs) > 0
        ? Number(stat.avgResponseMs)
        : null;

    const state: ApiHealthState = {
      id: api.id,
      status,
      lastSuccess,
      responseTimeMs,
      cacheAgeHours,
    };

    return { ...api, ...state };
  });

  const activeCount = entries.filter((e) => e.status === "active").length;
  const inactiveCount = entries.filter((e) => e.status === "inactive").length;
  const degradedCount = entries.filter((e) => e.status === "degraded").length;

  return {
    entries,
    activeCount,
    inactiveCount,
    degradedCount,
    totalCount: entries.length,
    generatedAt: nowMs,
  };
}

export function getCacheLabel(cacheAgeHours: number | null): string {
  if (cacheAgeHours === null) return "No data";
  if (cacheAgeHours < 0.25) return "Fresh";
  if (cacheAgeHours < 1) return `${Math.round(cacheAgeHours * 60)} min old`;
  if (cacheAgeHours < 24) return `${Math.round(cacheAgeHours)} hr old`;
  return `${Math.round(cacheAgeHours / 24)} days old`;
}

export function groupEntriesByCategory(
  entries: ApiHealthEntry[],
): Map<ApiCategory, ApiHealthEntry[]> {
  const map = new Map<ApiCategory, ApiHealthEntry[]>();
  for (const entry of entries) {
    const list = map.get(entry.category) ?? [];
    list.push(entry);
    map.set(entry.category, list);
  }
  return map;
}
