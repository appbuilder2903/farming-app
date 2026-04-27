# Argi Ai — Environment Variables Guide

> **Last updated:** 2026-04-24 | **Version:** 10.0.0

---

## ⚡ Quick Start — 10 Most Important Keys

Get these first — they unlock the core features immediately.

| Priority | Variable | Get It At | Free Tier |
|----------|----------|-----------|-----------|
| 1 | `VITE_GROQ_API_KEY` | [console.groq.com](https://console.groq.com) | ✅ Yes |
| 2 | `VITE_GEMINI_API_KEY` | [aistudio.google.com](https://aistudio.google.com) | ✅ Yes |
| 3 | `VITE_OPENWEATHER_API_KEY` | [openweathermap.org/api](https://openweathermap.org/api) | ✅ 1,000 calls/day |
| 4 | `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` | [supabase.com](https://supabase.com) | ✅ Free tier |
| 5 | `VITE_GOOGLE_API_KEY` | [console.cloud.google.com](https://console.cloud.google.com) | ✅ $200 credit/mo |
| 6 | `VITE_OPENROUTER_API_KEY` | [openrouter.ai](https://openrouter.ai) | ✅ Pay-as-you-go |
| 7 | `VITE_PERPLEXITY_API_KEY` | [perplexity.ai/api](https://www.perplexity.ai/api) | 💰 $5 min credit |
| 8 | `VITE_BHASHINI_API_KEY` | [bhashini.gov.in](https://bhashini.gov.in) | ✅ Free (Govt) |
| 9 | `VITE_DATA_GOV_IN_API_KEY` | [data.gov.in](https://data.gov.in) | ✅ Free (Govt) |
| 10 | `VITE_NEWS_API_KEY` | [newsapi.org](https://newsapi.org) | ✅ Free dev tier |

---

## 🆓 Free APIs — No Key Required

These work immediately with zero setup:

| API | Base URL | Used For |
|-----|----------|---------|
| Open-Meteo | `https://api.open-meteo.com/v1/forecast` | Weather (primary fallback) |
| Open-Meteo Air Quality | `https://air-quality-api.open-meteo.com/v1/air-quality` | AQI / pollution data |
| Open-Meteo Flood | `https://flood-api.open-meteo.com/v1/flood` | Flood risk alerts |
| Open-Meteo Marine | `https://marine-api.open-meteo.com/v1/marine` | Marine weather |
| SoilGrids (ISRIC) | `https://rest.isric.org/soilgrids/v2.0/properties/query` | Soil health data |
| OpenLandMap | `https://openlandmap.org/api/v1/query/point` | Land/soil global data |
| World Bank | `https://api.worldbank.org/v2/en/indicator` | Commodity price indices |
| iNaturalist | `https://api.inaturalist.org/v1` | Species/pest observation |
| GBIF | `https://api.gbif.org/v1` | Biodiversity / pest data |
| Overpass API (OSM) | `https://overpass-api.de/api/interpreter` | Nearby mandis / markets |
| OpenFarm | `https://openfarm.cc/api/v1/crops` | Crop growing guides |
| FAO GAEZ | `https://gaez.fao.org/server/rest/services` | Crop suitability zones |
| NASA POWER | `https://power.larc.nasa.gov/api` | Climate / solar data |
| Nominatim (OSM) | `https://nominatim.openstreetmap.org` | Geocoding / reverse geocoding |
| REST Countries | `https://restcountries.com/v3.1` | Country / language data |
| Open Food Facts | `https://world.openfoodfacts.org/api/v2` | Food / crop product data |
| Exchange Rates | `https://open.er-api.com/v6/latest` | Currency conversion |
| IP API | `https://ip-api.com/json` | Geo-location by IP |
| Google News RSS | `https://news.google.com/rss` | News feed |
| PIB RSS | `https://pib.gov.in/RssMain.aspx` | Govt press releases |
| MyGov RSS | `https://www.mygov.in/feeds/featured-activities/rss.xml` | Govt schemes feed |

---

## 🔄 Cascade Fallback Tables

### Weather (in priority order)
```
Open-Meteo (free, no key)
  → OpenWeatherMap (VITE_OPENWEATHER_API_KEY)
  → Weatherbit (VITE_WEATHERBIT_API_KEY)
  → Tomorrow.io (VITE_TOMORROW_IO_API_KEY)
  → Visual Crossing (VITE_VISUAL_CROSSING_KEY)
  → IMD (VITE_IMD_API_URL — free, no key)
  → Meteomatics (VITE_METEOMATICS_USER + VITE_METEOMATICS_PASSWORD)
  → AgroMonitoring (VITE_AGROMONITORING_API_KEY)
```

### Mandi Prices (in priority order)
```
Agmarknet (VITE_AGMARKNET_API_URL — free Govt)
  → eNAM (VITE_ENAM_API_KEY)
  → data.gov.in (VITE_DATA_GOV_IN_API_KEY)
  → APEDA (VITE_APEDA_API_KEY)
  → World Bank (free, no key)
  → Alpha Vantage (VITE_ALPHA_VANTAGE_KEY)
  → Quandl/Nasdaq (VITE_QUANDL_API_KEY)
  → Perplexity Sonar live search (VITE_PERPLEXITY_API_KEY)
```

### Crop Disease Detection (in priority order)
```
Gemini 2.5 Flash Vision (VITE_GEMINI_API_KEY)
  → GPT-4o Vision (VITE_OPENAI_API_KEY)
  → Crop.Health / Kindwise (VITE_CROP_HEALTH_API_KEY)
  → PlantNet (VITE_PLANTNET_API_KEY — free tier)
  → Plant.id (VITE_PLANT_ID_API_KEY)
  → PlantDiseaseNet via HuggingFace (VITE_HUGGINGFACE_API_KEY)
  → iNaturalist (free, no key)
```

### AI Chat (in priority order)
```
Groq Llama 3.3 70B (VITE_GROQ_API_KEY) — fastest
  → Gemini 2.5 Flash (VITE_GEMINI_API_KEY)
  → OpenRouter Claude 3.5 (VITE_OPENROUTER_API_KEY)
  → OpenRouter Llama 4 Scout (VITE_OPENROUTER_API_KEY)
  → OpenAI GPT-4o (VITE_OPENAI_API_KEY)
  → Perplexity Sonar (VITE_PERPLEXITY_API_KEY) — live web search
  → Groq Mixtral 8x7B (VITE_GROQ_API_KEY) — fallback
  → Groq Gemma 2 9B (VITE_GROQ_API_KEY) — fast fallback
```

### Translation (in priority order)
```
Bhashini (VITE_BHASHINI_API_KEY — free Govt, best for Indian languages)
  → IndicTrans2 via HuggingFace (VITE_HUGGINGFACE_API_KEY)
  → Google Translate (VITE_GOOGLE_API_KEY)
  → Azure Translator (VITE_AZURE_TRANSLATOR_KEY)
  → LibreTranslate (VITE_LIBRE_TRANSLATE_URL — free)
  → NLLB-200 via HuggingFace (VITE_HUGGINGFACE_API_KEY)
```

### Voice STT (in priority order)
```
Bhashini Vaani (VITE_BHASHINI_API_KEY — best for Indian languages)
  → Deepgram (VITE_DEEPGRAM_API_KEY — fastest)
  → OpenAI Whisper (VITE_OPENAI_API_KEY — most accurate)
  → Google Speech-to-Text (VITE_GOOGLE_STT_KEY)
  → AssemblyAI (VITE_ASSEMBLYAI_API_KEY)
  → Browser Web Speech API (free, no key, built-in)
```

### Voice TTS (in priority order)
```
Bhashini (VITE_BHASHINI_API_KEY — Indian languages)
  → Sarvam AI (VITE_SARVAM_AI_KEY — natural Indian voice)
  → ElevenLabs (VITE_ELEVENLABS_API_KEY — most natural)
  → Google WaveNet TTS (VITE_GOOGLE_TTS_KEY)
  → Azure TTS (VITE_AZURE_TTS_KEY)
  → Browser SpeechSynthesis API (free, no key, built-in)
```

---

## 📋 Complete Variable Reference

### Supabase

| Variable | Purpose | Type | Where to Get |
|----------|---------|------|-------------|
| `VITE_SUPABASE_URL` | Supabase project URL | Required | [supabase.com](https://supabase.com) → Project Settings → API |
| `VITE_SUPABASE_ANON_KEY` | Supabase publishable key | Required | Same as above |
| `NEXT_PUBLIC_SUPABASE_URL` | Next.js alias for Supabase URL | Required | Same as above |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Next.js alias for anon key | Required | Same as above |

**Fails if missing:** All data persistence, shadow write-through, crop diagnosis history, chat history, mandi price cache, user profiles.

---

### AI / LLM Models

| Variable | Provider | Models | Type | Cost | Fails Without |
|----------|---------|--------|------|------|--------------|
| `VITE_GROQ_API_KEY` | Groq | Llama 3.3 70B, Mixtral 8x7B, Gemma 2 9B | Required | Free tier generous | AI chat speed |
| `VITE_GEMINI_API_KEY` | Google Gemini | Gemini 2.5 Flash, Pro | Required | Free tier available | Crop photo analysis |
| `VITE_GOOGLE_AI_STUDIO_API_KEY` | Google AI Studio | Gemini models | Optional | Free | Extended Gemini access |
| `VITE_OPENAI_API_KEY` | OpenAI | GPT-4o, GPT-4o Vision, Whisper | Optional | Pay-per-use | Vision fallback, Whisper STT |
| `VITE_OPENROUTER_API_KEY` | OpenRouter | Claude 3.5, Llama 4, Mistral 7B, Qwen 2.5, Llava 1.6 | Required | Pay-per-use | 200+ model access |
| `VITE_PERPLEXITY_API_KEY` | Perplexity | Sonar (live web search) | Required | $5 min credit | Live price/news search |
| `VITE_BYTEZ_AI_KEY` | Bytez AI | Edge models | Optional | Pay-per-use | Bytez edge inference |
| `VITE_OXLO_AI_KEY` | Oxlo AI | Multilingual models | Optional | Pay-per-use | Oxlo multilingual AI |
| `VITE_LONGCAT_API_KEY` | Longcat | Long-context models | Optional | Pay-per-use | Long-context reasoning |
| `VITE_TOGETHER_AI_KEY` | Together AI | Llama 3.2 90B Vision, Falcon 40B | Optional | Pay-per-use | Together AI models |
| `VITE_COHERE_API_KEY` | Cohere | Command R+ | Optional | Free trial | Retrieval-augmented gen |
| `VITE_ANTHROPIC_API_KEY` | Anthropic | Claude 3.5 (direct) | Optional | Pay-per-use | Direct Claude access |
| `VITE_HUGGINGFACE_API_KEY` | HuggingFace | PlantDiseaseNet, CropNet, NLLB-200 + 500k models | Optional | Free inference | Open-source model fallbacks |
| `VITE_REPLICATE_API_KEY` | Replicate | Vision models | Optional | Pay-per-use | Replicate model hosting |
| `VITE_FIREWORKS_API_KEY` | Fireworks AI | Fast open-source inference | Optional | Pay-per-use | Fireworks fast models |
| `VITE_MISTRAL_API_KEY` | Mistral AI | Mistral 7B, Mixtral 8x22B | Optional | Pay-per-use | Direct Mistral endpoint |
| `VITE_DEEPSEEK_API_KEY` | DeepSeek | DeepSeek V2, Coder | Optional | Pay-per-use | DeepSeek models |
| `VITE_AI21_API_KEY` | AI21 Labs | Jurassic-2 Ultra | Optional | Pay-per-use | AI21 models |
| `VITE_EDEN_AI_KEY` | Eden AI | Multi-provider aggregation | Optional | Pay-per-use | Eden AI routing |

**Model ID Variables:**

| Variable | Default | Notes |
|----------|---------|-------|
| `VITE_GROQ_MODEL_PRIMARY` | `llama-3.3-70b-versatile` | Best quality Groq model |
| `VITE_GROQ_MODEL_FAST` | `gemma2-9b-it` | Fastest for simple queries |
| `VITE_GROQ_MODEL_BALANCED` | `mixtral-8x7b-32768` | Balance of speed + quality |
| `VITE_OPENROUTER_MODEL_CLAUDE` | `anthropic/claude-3.5-sonnet` | Claude via OpenRouter |
| `VITE_OPENROUTER_MODEL_LLAMA4` | `meta-llama/llama-4-scout` | Latest Llama |
| `VITE_GEMINI_MODEL_FLASH` | `gemini-2.5-flash-preview-04-17` | Fast Gemini |
| `VITE_GEMINI_MODEL_PRO` | `gemini-2.5-pro-preview-03-25` | Best Gemini quality |
| `VITE_OPENAI_MODEL_CHAT` | `gpt-4o` | Latest GPT-4o |
| `VITE_OPENAI_MODEL_VISION` | `gpt-4o` | Vision analysis |

---

### Crop Disease / Plant Detection

| Variable | Provider | Type | Cost | Get Key | Notes |
|----------|---------|------|------|---------|-------|
| `VITE_CROP_HEALTH_API_KEY` | Crop.Health (Kindwise) | Optional | Freemium | [kindwise.com](https://www.kindwise.com) | 288 diseases, 23 crops |
| `VITE_PLANTNET_API_KEY` | PlantNet | Optional | Free 500/day | [my.plantnet.org](https://my.plantnet.org/account) | Plant identification |
| `VITE_PLANT_ID_API_KEY` | Plant.id | Optional | Freemium | [plant.id](https://plant.id) | Disease identification |
| `VITE_KINDWISE_API_KEY` | Kindwise | Optional | Freemium | [kindwise.com](https://www.kindwise.com) | Alternate Kindwise endpoint |
| `VITE_CABI_API_KEY` | CABI | Optional | Paid | [cabi.org](https://www.cabi.org) | Crop protection compendium |

**Free fallbacks:** iNaturalist, GBIF, HuggingFace PlantDiseaseNet, Gemini Vision (uses `VITE_GEMINI_API_KEY`).

---

### Weather Providers

| Variable | Provider | Type | Cost | Get Key |
|----------|---------|------|------|---------|
| `VITE_OPENWEATHER_API_KEY` | OpenWeatherMap | Required | Free 1k/day | [openweathermap.org](https://openweathermap.org/api) |
| `VITE_WEATHERBIT_API_KEY` | Weatherbit | Optional | Free 500/day | [weatherbit.io](https://www.weatherbit.io) |
| `VITE_TOMORROW_IO_API_KEY` | Tomorrow.io | Optional | Free 500/day | [tomorrow.io](https://www.tomorrow.io) |
| `VITE_VISUAL_CROSSING_KEY` | Visual Crossing | Optional | Free 1k/day | [visualcrossing.com](https://www.visualcrossing.com) |
| `VITE_METEOMATICS_USER` | Meteomatics | Optional | Trial available | [meteomatics.com](https://www.meteomatics.com) |
| `VITE_AGROMONITORING_API_KEY` | AgroMonitoring | Optional | Freemium | [agromonitoring.com](https://agromonitoring.com) |
| `VITE_AMBEE_API_KEY` | Ambee | Optional | Freemium | [ambeedata.com](https://www.ambeedata.com) |
| `VITE_NOAA_API_KEY` | NOAA | Optional | Free | [ncdc.noaa.gov](https://www.ncdc.noaa.gov/cdo-web/webservices/v2) |

**Open-Meteo is always-on fallback — no key required.**

---

### Mandi Prices

| Variable | Provider | Type | Cost | Get Key |
|----------|---------|------|------|---------|
| `VITE_DATA_GOV_IN_API_KEY` | data.gov.in | Required | Free | [data.gov.in](https://data.gov.in) → Register |
| `VITE_ENAM_API_KEY` | eNAM | Optional | Free | [enam.gov.in](https://enam.gov.in) |
| `VITE_APEDA_API_KEY` | APEDA | Optional | Free | [apeda.gov.in](https://apeda.gov.in) |
| `VITE_QUANDL_API_KEY` | Quandl/Nasdaq | Optional | Free tier | [data.nasdaq.com](https://data.nasdaq.com) |
| `VITE_ALPHA_VANTAGE_KEY` | Alpha Vantage | Optional | Free 25/day | [alphavantage.co](https://www.alphavantage.co) |

**Agmarknet and World Bank work without keys.**

---

### Satellite / Soil / NDVI

| Variable | Provider | Type | Cost | Get Key |
|----------|---------|------|------|---------|
| `VITE_SENTINEL_HUB_CLIENT_ID/SECRET` | Sentinel Hub | Optional | Free trial | [sentinel-hub.com](https://www.sentinel-hub.com) |
| `VITE_NASA_EARTHDATA_TOKEN` | NASA EarthData | Optional | Free | [earthdata.nasa.gov](https://earthdata.nasa.gov) → Register |
| `VITE_FARMONAUT_API_KEY` | Farmonaut | Optional | Freemium | [farmonaut.com](https://farmonaut.com) |
| `VITE_PLANET_LABS_API_KEY` | Planet Labs | Optional | Paid | [planet.com](https://www.planet.com) |
| `VITE_EOS_CROP_API_KEY` | EOS Crop Monitoring | Optional | Freemium | [eos.com](https://eos.com) |
| `VITE_ISRO_BHUVAN_TOKEN` | ISRO Bhuvan | Optional | Free | [bhuvan.nrsc.gov.in](https://bhuvan.nrsc.gov.in) |
| `VITE_COPERNICUS_CLIENT_ID/SECRET` | Copernicus CDS | Optional | Free | [cds.climate.copernicus.eu](https://cds.climate.copernicus.eu) |
| `VITE_GEE_SERVICE_ACCOUNT` | Google Earth Engine | Optional | Free research | [earthengine.google.com](https://earthengine.google.com) |

**SoilGrids and OpenLandMap are always-on — no key required.**

---

### Translation / Multilingual

| Variable | Provider | Type | Cost | Languages |
|----------|---------|------|------|---------|
| `VITE_BHASHINI_API_KEY` | Bhashini (Govt) | Required | Free | All 22 Indian scheduled languages |
| `VITE_BHASHINI_USER_ID` | Bhashini | Required | Free | — |
| `VITE_BHASHINI_ULCA_API_KEY` | Bhashini ULCA | Optional | Free | — |
| `VITE_SARVAM_AI_KEY` | Sarvam AI | Optional | Freemium | Indian languages |
| `VITE_AZURE_TRANSLATOR_KEY` | Azure Cognitive | Optional | Free 2M chars/mo | 100+ languages |
| `VITE_GOOGLE_TRANSLATE_KEY` | Google Translate | Optional | $20/M chars | 130+ languages |

**HuggingFace NLLB-200 covers 200 languages as free fallback.**

**Register for Bhashini at:** [bhashini.gov.in/bhashaverse](https://bhashini.gov.in/bhashaverse) — free for Indian govt initiative.

---

### Voice STT / TTS

| Variable | Provider | Type | Cost | Get Key |
|----------|---------|------|------|---------|
| `VITE_DEEPGRAM_API_KEY` | Deepgram | Optional | $200 free credit | [deepgram.com](https://deepgram.com) |
| `VITE_ASSEMBLYAI_API_KEY` | AssemblyAI | Optional | Free tier | [assemblyai.com](https://www.assemblyai.com) |
| `VITE_ELEVENLABS_API_KEY` | ElevenLabs | Optional | Free 10k chars/mo | [elevenlabs.io](https://elevenlabs.io) |
| `VITE_AZURE_TTS_KEY` | Azure TTS | Optional | Free 0.5M chars/mo | [portal.azure.com](https://portal.azure.com) |

**Browser Web Speech API is always-on fallback — no key required.**

---

### News & Government

| Variable | Provider | Type | Cost | Get Key |
|----------|---------|------|------|---------|
| `VITE_NEWS_API_KEY` | NewsAPI | Required | Free dev tier | [newsapi.org](https://newsapi.org) |
| `VITE_GNEWS_API_KEY` | GNews | Optional | Free 100/day | [gnews.io](https://gnews.io) |
| `VITE_TAVILY_API_KEY` | Tavily | Optional | Free 1k/mo | [tavily.com](https://tavily.com) |
| `VITE_SERPAPI_KEY` | SerpAPI | Optional | Free 100/mo | [serpapi.com](https://serpapi.com) |

---

### Maps & Location

| Variable | Provider | Type | Cost | Get Key |
|----------|---------|------|------|---------|
| `VITE_GOOGLE_MAPS_KEY` | Google Maps | Required | $200 credit/mo | [console.cloud.google.com](https://console.cloud.google.com) |
| `VITE_MAPBOX_ACCESS_TOKEN` | Mapbox | Optional | Free 50k/mo | [mapbox.com](https://www.mapbox.com) |
| `VITE_OPENROUTE_API_KEY` | OpenRouteService | Optional | Free 2k/day | [openrouteservice.org](https://openrouteservice.org) |
| `VITE_GEOAPIFY_KEY` | Geoapify | Optional | Free 3k/day | [geoapify.com](https://www.geoapify.com) |

**Nominatim (OpenStreetMap) and Overpass are always-on — no key required.**

---

### Authentication

| Variable | Provider | How to Get |
|----------|---------|-----------|
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth | [console.cloud.google.com](https://console.cloud.google.com) → APIs & Services → Credentials |
| `VITE_GITHUB_CLIENT_ID` | GitHub OAuth | [github.com/settings/developers](https://github.com/settings/developers) → New OAuth App |
| `VITE_MICROSOFT_CLIENT_ID` | Microsoft OAuth | [portal.azure.com](https://portal.azure.com) → App registrations |
| `VITE_NETLIFY_CLIENT_ID` | Netlify OAuth | [app.netlify.com](https://app.netlify.com) → OAuth apps |

---

### Security Variables

| Variable | Purpose | Format | Notes |
|----------|---------|--------|-------|
| `VITE_JWT_SECRET` | JWT token signing | Min 32 chars, random | Generate: `openssl rand -base64 32` |
| `VITE_SESSION_SECRET` | Session cookie signing | Min 32 chars, random | Generate: `openssl rand -base64 32` |
| `VITE_AES_ENCRYPTION_KEY` | API key encryption (AES-256-GCM) | 32-byte hex string | Generate: `openssl rand -hex 32` |
| `VITE_CSRF_SECRET` | CSRF token signing | Min 16 chars, random | Generate: `openssl rand -base64 16` |

---

### LOWC / LOIC Protection Settings

| Variable | Default | Purpose |
|----------|---------|---------|
| `VITE_LOWC_DEDUP_WINDOW_MS` | `1000` | Frontend deduplication window (ms) — prevents duplicate API calls within 1 second |
| `VITE_LOWC_RATE_LIMIT_FARMER` | `100` | Max requests/minute for farmer role |
| `VITE_LOWC_RATE_LIMIT_ADMIN` | `500` | Max requests/minute for admin role |
| `VITE_LOWC_NONCE_TTL_SECS` | `30` | Idempotency nonce TTL — requests older than 30s are rejected |
| `VITE_LOIC_MAX_QUEUE_DEPTH` | `50` | Max concurrent requests in queue before backpressure kicks in |
| `VITE_LOIC_BACKPRESSURE_THRESHOLD` | `0.8` | Queue fill % to trigger backpressure (0.8 = 80%) |

---

### Cache TTL Settings

| Variable | Default | Duration | Used For |
|----------|---------|----------|---------|
| `VITE_OFFLINE_CACHE_TTL_WEATHER` | `1800000` | 30 minutes | Weather forecasts |
| `VITE_OFFLINE_CACHE_TTL_MANDI` | `14400000` | 4 hours | Mandi prices |
| `VITE_OFFLINE_CACHE_TTL_NEWS` | `7200000` | 2 hours | News articles |
| `VITE_OFFLINE_CACHE_TTL_CROP` | `86400000` | 24 hours | Crop disease data |
| `VITE_OFFLINE_CACHE_TTL_SATELLITE` | `43200000` | 12 hours | Satellite/NDVI data |

---

### Feature Flags

| Variable | Default | Controls |
|----------|---------|---------|
| `VITE_ENABLE_VOICE` | `true` | Voice input/output features |
| `VITE_ENABLE_OFFLINE_MODE` | `true` | Local cache for 2G/offline areas |
| `VITE_ENABLE_SATELLITE` | `true` | Satellite NDVI farm health page |
| `VITE_ENABLE_LIVEKIT` | `true` | LiveKit real-time voice rooms |
| `VITE_ENABLE_MANDI` | `true` | Mandi prices page |
| `VITE_ENABLE_CROP_DOCTOR` | `true` | Crop disease detection page |
| `VITE_ENABLE_MACHINE_RENTAL` | `true` | Machine rental marketplace |
| `VITE_ENABLE_NEWS` | `true` | Live news hub |
| `VITE_ENABLE_SUPABASE_SHADOW_WRITE` | `true` | Dual-write to Supabase + backend |

---

## 🔒 Security Best Practices

### Never commit `.env`
Add `.env` to your `.gitignore`:
```
.env
.env.local
.env.*.local
```

### For production deployment on Cloudflare

1. Go to **Cloudflare Dashboard → Workers & Pages → Your Project → Settings → Environment Variables**
2. Add each key there — encrypted at rest, never in your code
3. For sensitive secrets, use **Workers Secrets**: `wrangler secret put VARIABLE_NAME`

### Recommended: Use Doppler for secret management

Doppler syncs all your secrets to Cloudflare automatically on every deploy:
1. Sign up at [doppler.com](https://doppler.com) (free tier available)
2. Create project → add all your keys in the dashboard
3. Connect to Cloudflare → Doppler pushes secrets on deploy
4. Your `.env` never exists as a file in CI/CD

### Key rotation reminder

The following keys were shared in conversation and should be **rotated immediately**:
- `VITE_GROQ_API_KEY` — rotate at [console.groq.com](https://console.groq.com)
- `VITE_GEMINI_API_KEY` / `VITE_GOOGLE_AI_STUDIO_API_KEY` — rotate at [aistudio.google.com](https://aistudio.google.com)
- `VITE_OPENAI_API_KEY` — rotate at [platform.openai.com](https://platform.openai.com)
- `VITE_OPENROUTER_API_KEY` — rotate at [openrouter.ai](https://openrouter.ai)
- `VITE_PERPLEXITY_API_KEY` — rotate at [perplexity.ai/api](https://www.perplexity.ai/api)
- `VITE_LIVEKIT_API_KEY/SECRET` — rotate at [livekit.io](https://livekit.io)
- Any key shared in a chat conversation should be treated as potentially exposed.

---

## 🏗️ Supabase Setup

Your project is pre-configured with:
- **URL:** `https://kbfcnskappfeqgkavbya.supabase.co`
- **Publishable key:** `sb_publishable_RhvtRVjx1kMrv_IeLIAJRg_Ekq_ZiYr1m`

### Tables used by Argi Ai

| Table | Purpose |
|-------|---------|
| `users` | Farmer profiles, language preference, role |
| `crop_detections` | Photo analysis history, diagnosis results |
| `chat_sessions` | AI chat history per user |
| `tool_rental_listings` | Tractor/machinery listed for rent |
| `tool_rental_bookings` | Booking records with GPS + timestamps |
| `mandi_prices` | Cached price data with "updated X hours ago" |
| `pest_detections` | Pest identification history |
| `news_cache` | Cached news articles per language |
| `api_health` | API availability status log |
| `idempotency_keys` | LOWC nonce storage for dedup |

### Install packages
```bash
npm install @supabase/supabase-js @supabase/ssr
```

---

## 📦 All API Directories Referenced

The following API directories were consulted to build this configuration:

- [github.com/public-apis/public-apis](https://github.com/public-apis/public-apis)
- [github.com/public-api-lists/public-api-lists](https://github.com/public-api-lists/public-api-lists)
- [github.com/abhishekbanthia/Public-APIs](https://github.com/abhishekbanthia/Public-APIs)
- [rapidapi.com/hub](https://rapidapi.com/hub)
- [apis.guru/browse-apis](https://apis.guru/browse-apis/)
- [data.gov.in](https://data.gov.in)
- [data.gov](https://data.gov)
- [data.europa.eu](https://data.europa.eu)
- [api.data.gov](https://api.data.gov)
- [awesomedata/awesome-public-datasets](https://github.com/awesomedata/awesome-public-datasets)
