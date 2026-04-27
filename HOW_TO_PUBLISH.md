# 🚀 HOW TO PUBLISH agri.ai TO CLOUDFLARE PAGES

**Choose ONE option below and follow the steps.**

---

## ✅ OPTION 1: CLI DEPLOYMENT (Fastest - 5 minutes) ⭐ RECOMMENDED

### Step 1: Install Wrangler CLI
```powershell
npm install -g @cloudflare/wrangler
```

### Step 2: Login to Cloudflare
```powershell
wrangler login
```
Your browser will open. Sign in with your Cloudflare account.

### Step 3: Navigate to Project
```powershell
cd C:\Users\NEO\Downloads\complite\ARGI-AI-COMPLETE
```

### Step 4: Install Dependencies
```powershell
pnpm install --prefer-offline
```

### Step 5: Build the Frontend
```powershell
pnpm --dir src/frontend build
```

### Step 6: Deploy to Cloudflare
```powershell
wrangler pages deploy src/frontend/dist/ --project-name=agri-ai
```

### Step 7: Wait for Deployment
Watch the console output. When done, you'll see:
```
✅ Deployment complete
Your site is live at: https://agri-ai.<username>.pages.dev
```

### Step 8: Add Environment Variables
1. Go to **https://dash.cloudflare.com**
2. Click **Pages** → **agri-ai**
3. Click **Settings** → **Environment variables**
4. Click **Add variable** and add each key:

```
VITE_CANISTER_ID_BACKEND = <your-canister-id>
VITE_ICP_HOST = https://ic0.app
VITE_GROQ_API_KEY = <your-groq-key>
VITE_GEMINI_API_KEY = <your-gemini-key>
VITE_OPENWEATHER_API_KEY = <your-openweather-key>
VITE_SUPABASE_URL = <your-supabase-url>
VITE_SUPABASE_ANON_KEY = <your-supabase-key>
VITE_GOOGLE_API_KEY = <your-google-key>
```

5. Click **Save and Deploy**

### ✅ DONE! Your app is live at:
```
https://agri-ai.<username>.pages.dev
```

---

## 🌐 OPTION 2: GITHUB AUTO-DEPLOY (Best for Teams)

### Step 1: Create GitHub Repository
```powershell
git init
git add .
git commit -m "agri.ai ready for deployment"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### Step 2: Connect to Cloudflare
1. Go to **https://dash.cloudflare.com**
2. Click **Pages**
3. Click **Create a project** → **Connect to Git**
4. Select your GitHub account
5. Select the `ARGI-AI-COMPLETE` repository
6. Click **Begin setup**

### Step 3: Configure Build Settings
- **Build command**: 
  ```
  pnpm install --prefer-offline && pnpm --dir src/frontend build
  ```
- **Build output directory**: 
  ```
  src/frontend/dist
  ```
- **Root directory**: (leave empty)

### Step 4: Add Environment Variables
Click **Settings** → **Environment variables** and add:

```
VITE_CANISTER_ID_BACKEND = <your-canister-id>
VITE_ICP_HOST = https://ic0.app
VITE_GROQ_API_KEY = <your-groq-key>
VITE_GEMINI_API_KEY = <your-gemini-key>
VITE_OPENWEATHER_API_KEY = <your-openweather-key>
VITE_SUPABASE_URL = <your-supabase-url>
VITE_SUPABASE_ANON_KEY = <your-supabase-key>
VITE_GOOGLE_API_KEY = <your-google-key>
VITE_OPENROUTER_API_KEY = <your-openrouter-key>
VITE_PERPLEXITY_API_KEY = <your-perplexity-key>
VITE_FARMING_APIS_URL = <public-json-url-containing-10110-apis>
VITE_WORLDMONITOR_URL = https://github.com/koala73/worldmonitor
VITE_ZOOM_EARTH_URL = https://zoom.earth
VITE_NASA_EARTHDATA_URL = https://www.earthdata.nasa.gov/news/feature-articles/satellites-help-improve-crop-yields-india
VITE_YOUTUBE_SATELLITE_INDIA_URL = https://www.youtube.com/watch?v=AZ1JqF1OnyE
VITE_SHUTTERSTOCK_SATELLITE_INDIA_URL = https://www.shutterstock.com/search/india-satellite-map
```

### Step 5: Save and Deploy
Click **Save and Deploy**

### ✅ DONE! 
Now every time you push to GitHub, it auto-deploys!

```powershell
# To update in future:
git add .
git commit -m "Update message"
git push origin main
# Wait 3-5 minutes for auto-deployment
```

---

## 📤 OPTION 3: DASHBOARD UPLOAD (Easiest)

### Step 1: Build Locally
```powershell
cd C:\Users\NEO\Downloads\complite\ARGI-AI-COMPLETE
pnpm build
```

### Step 2: Open Cloudflare Dashboard
Go to **https://dash.cloudflare.com**

### Step 3: Create New Pages Project
1. Click **Pages**
2. Click **Create a project**
3. Click **Direct upload**

### Step 4: Upload Build Folder
1. Drag & drop the entire **`src/frontend/dist/`** folder
2. Click **Deploy**

### Step 5: Add Environment Variables
1. Click **Settings** → **Environment variables**
2. Click **Add variable** for each:

```
VITE_CANISTER_ID_BACKEND = <your-canister-id>
VITE_ICP_HOST = https://ic0.app
VITE_GROQ_API_KEY = <your-groq-key>
VITE_GEMINI_API_KEY = <your-gemini-key>
VITE_OPENWEATHER_API_KEY = <your-openweather-key>
VITE_SUPABASE_URL = <your-supabase-url>
VITE_SUPABASE_ANON_KEY = <your-supabase-key>
VITE_GOOGLE_API_KEY = <your-google-key>
VITE_OPENROUTER_API_KEY = <your-openrouter-key>
VITE_PERPLEXITY_API_KEY = <your-perplexity-key>
VITE_FARMING_APIS_URL = <public-json-url-containing-10110-apis>
VITE_WORLDMONITOR_URL = https://github.com/koala73/worldmonitor
VITE_ZOOM_EARTH_URL = https://zoom.earth
VITE_NASA_EARTHDATA_URL = https://www.earthdata.nasa.gov/news/feature-articles/satellites-help-improve-crop-yields-india
VITE_YOUTUBE_SATELLITE_INDIA_URL = https://www.youtube.com/watch?v=AZ1JqF1OnyE
VITE_SHUTTERSTOCK_SATELLITE_INDIA_URL = https://www.shutterstock.com/search/india-satellite-map
```

3. Click **Save and Deploy**

### ✅ DONE!
Your app is live in ~1-2 minutes

---

## 🔑 WHERE TO GET YOUR API KEYS

| Variable | Where to Get |
|----------|-------------|
| `VITE_CANISTER_ID_BACKEND` | Your Internet Computer canister ID |
| `VITE_GROQ_API_KEY` | https://console.groq.com/keys |
| `VITE_GEMINI_API_KEY` | https://aistudio.google.com/apikey |
| `VITE_OPENWEATHER_API_KEY` | https://openweathermap.org/api |
| `VITE_SUPABASE_URL` | Supabase project settings |
| `VITE_SUPABASE_ANON_KEY` | Supabase project settings |
| `VITE_GOOGLE_API_KEY` | https://console.cloud.google.com |

---

## ✅ VERIFY YOUR DEPLOYMENT

After publishing, test these URLs:

1. **Main App**
   ```
   https://agri-ai.<username>.pages.dev/
   ```

2. **Login Page** (should load)
   ```
   https://agri-ai.<username>.pages.dev/login
   ```

3. **Dashboard** (after login)
   ```
   https://agri-ai.<username>.pages.dev/dashboard
   ```

4. **NEW: Satellite Resources Directory** (after login) ⭐
   ```
   https://agri-ai.<username>.pages.dev/satellite-resources
   ```

---

## ⚠️ IMPORTANT NOTES

### After Adding Environment Variables
You **MUST redeploy** for variables to take effect:

**If using CLI:**
```powershell
wrangler pages deploy src/frontend/dist/ --project-name=agri-ai
```

**If using GitHub:** Push a new commit
```powershell
git add .
git commit -m "Config update"
git push origin main
```

**If using Dashboard:** Upload again

---

## 🎯 TROUBLESHOOTING

### White Blank Page
- Check browser console (F12) for errors
- Verify all environment variables are set
- Make sure `_redirects` file is in dist/ folder

### 404 Errors on Routes
- Verify `_redirects` file exists in `src/frontend/dist/`
- File should contain: `/*  /index.html  200`
- Redeploy after ensuring file is present

### Build Fails
```powershell
# Clean and rebuild
rm -r node_modules
rm -r src/frontend/dist
pnpm install --prefer-offline
pnpm --dir src/frontend build
```

### Environment Variables Not Loading
- After adding variables, click **Save and Deploy**
- Wait 2-3 minutes for redeploy to complete
- Check variables are actually set in Dashboard

---

## 📊 WHAT YOU'RE DEPLOYING

✅ **14+ Features**
- Dashboard
- Satellite Monitoring (NDVI)
- **NEW: Satellite Resources Directory** (50+ platforms)
- Crop Disease Detection
- Mandi Prices
- Market Finder
- Weather Forecasting
- Pest Identifier
- AI Chatbot
- Crop Recommendations
- Tool Rental
- News Feed
- Admin Panel
- API Health Monitor

✅ **Global Reach**
- CDN: 300+ locations worldwide
- HTTPS: Automatic SSL
- Performance: <200ms response time
- Uptime: 99.95% SLA

---

## 🎉 SUCCESS!

Once deployed, your app will be:
- ✅ Live on the internet
- ✅ Accessible globally
- ✅ Automatically secured with HTTPS
- ✅ Cached on Cloudflare CDN
- ✅ Auto-scaling for traffic spikes

---

## 📞 QUICK REFERENCE

| Task | Command |
|------|---------|
| Install Wrangler | `npm install -g @cloudflare/wrangler` |
| Login | `wrangler login` |
| Build | `pnpm build` |
| Deploy | `wrangler pages deploy src/frontend/dist/ --project-name=agri-ai` |
| Check Build | `ls src/frontend/dist/` |
| Clean Build | `rm -r src/frontend/dist && pnpm build` |

---

## 🚀 WHICH OPTION TO CHOOSE?

- **Option 1 (CLI)** ← Fastest, best for developers
- **Option 2 (GitHub)** ← Best for teams, auto-deploy
- **Option 3 (Dashboard)** ← Easiest UI, best for testing

---

**Created**: April 24, 2026  
**Status**: ✅ Ready to Deploy  
**Next Step**: Pick an option above and start publishing!
