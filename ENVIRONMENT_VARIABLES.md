# Environment Variables Setup Guide

## 📋 Required Variables for Cloudflare Deployment

Add these to Cloudflare Pages Settings → Environment Variables:

```bash
# ICP/Backend Configuration
VITE_CANISTER_ID_BACKEND=<your-canister-id>
VITE_ICP_HOST=https://ic0.app

# API Keys (Get free tier from links below)
VITE_GROQ_API_KEY=<your-groq-key>
VITE_GEMINI_API_KEY=<your-gemini-key>
VITE_OPENWEATHER_API_KEY=<your-weather-key>
VITE_SUPABASE_URL=<your-supabase-url>
VITE_SUPABASE_ANON_KEY=<your-supabase-key>
VITE_GOOGLE_API_KEY=<your-google-key>
VITE_OPENROUTER_API_KEY=<your-openrouter-key>

# Feature Flags
VITE_ENABLE_OFFLINE=true
VITE_CACHE_STRATEGY=aggressive
```

## 🔐 Setting Variables in Cloudflare

### Option 1: Via Wrangler CLI
```bash
wrangler pages secret put VITE_GROQ_API_KEY
# Paste your key, press Enter, then Ctrl+D
```

### Option 2: Via Cloudflare Dashboard
1. Go to Pages → Your Project → Settings → Environment Variables
2. Add each variable
3. Save

## 🎯 Getting Free API Keys

| Service | Link | Free Tier | Priority |
|---------|------|-----------|----------|
| **Groq AI** | [console.groq.com](https://console.groq.com) | ✅ Yes | ⭐⭐⭐ |
| **Google Gemini** | [aistudio.google.com](https://aistudio.google.com) | ✅ Yes | ⭐⭐⭐ |
| **OpenWeather** | [openweathermap.org/api](https://openweathermap.org/api) | ✅ 1,000 calls/day | ⭐⭐ |
| **Supabase** | [supabase.com](https://supabase.com) | ✅ Free tier | ⭐⭐⭐ |
| **Google Maps** | [console.cloud.google.com](https://console.cloud.google.com) | ✅ $200 credit | ⭐⭐ |
| **OpenRouter** | [openrouter.ai](https://openrouter.ai) | ✅ Pay-as-you-go | ⭐ |

## ✅ Verification

After setting variables, verify they're loaded:
1. Deploy your site
2. Open browser DevTools (F12)
3. Go to Console
4. Run: `Object.keys(import.meta.env).filter(k => k.startsWith('VITE_'))`
5. You should see all your variables!

## 🚀 Deploy with Environment Variables

```bash
# 1. Build locally with env file
pnpm build

# 2. Deploy to Cloudflare
wrangler pages deploy src/frontend/dist/

# 3. Set secrets
wrangler pages secret put VITE_GROQ_API_KEY

# 4. Verify
wrangler pages secret list
```
