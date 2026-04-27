# 📦 ARGI-AI COMPLETE - DEPLOYMENT GUIDE

## 🎯 Choose Your Deployment Platform

This project is ready for deployment on multiple platforms. Choose one:

| Platform | Best For | Setup Time | Cost | Links |
|----------|----------|-----------|------|-------|
| **Cloudflare Pages** | ⭐ Best for SPA + ICP | 5 min | Free | [Start](#-cloudflare-pages-recommended) |
| **Vercel** | Next.js style | 5 min | Free | [Start](#-vercel) |
| **Netlify** | Simple deployment | 5 min | Free | [Start](#-netlify) |
| **GitHub Pages** | Static sites | 10 min | Free | [Start](#-github-pages) |

---

## ⭐ Cloudflare Pages (Recommended)

### Why Cloudflare?
- ✅ Global CDN included
- ✅ Best performance for ICP apps
- ✅ Environment variables support
- ✅ Unlimited bandwidth
- ✅ Free tier available

### Quick Deploy (5 minutes)

#### 1️⃣ Install Wrangler
```bash
npm install -g wrangler
```

#### 2️⃣ Authenticate
```bash
wrangler login
```

#### 3️⃣ Build & Deploy
```bash
# From project root
pnpm install
pnpm run build
wrangler pages deploy src/frontend/dist/
```

✅ **Done!** Your site is live at `https://argi-ai.pages.dev`

### 4️⃣ Add Environment Variables
```bash
wrangler pages secret put VITE_GROQ_API_KEY
wrangler pages secret put VITE_GEMINI_API_KEY
wrangler pages secret put VITE_OPENWEATHER_API_KEY
wrangler pages secret put VITE_SUPABASE_URL
wrangler pages secret put VITE_SUPABASE_ANON_KEY
# ... add all API keys from .env.production
```

### Enable Git-based Deployments (CI/CD)

1. Push to GitHub
2. Cloudflare Dashboard → Pages → Create Project
3. Connect GitHub repository
4. Build command: `pnpm install && pnpm run build`
5. Build directory: `src/frontend/dist`
6. Add environment variables in Settings
7. Save & Deploy

**Automatic deploys on every push!** 🚀

---

## 🔗 Vercel

### Quick Deploy

#### 1️⃣ Install Vercel CLI
```bash
npm install -g vercel
```

#### 2️⃣ Deploy
```bash
vercel --prod
```

#### 3️⃣ Add Environment Variables
- Vercel Dashboard → Settings → Environment Variables
- Add all keys from `.env.production`
- Re-deploy for changes to take effect

**Live at:** `argi-ai.vercel.app`

---

## 🔵 Netlify

### Quick Deploy

#### 1️⃣ Install Netlify CLI
```bash
npm install -g netlify-cli
```

#### 2️⃣ Deploy
```bash
netlify deploy --prod --dir=src/frontend/dist
```

#### 3️⃣ Configure
- Netlify Dashboard → Site Settings → Build & Deploy
- Build command: `pnpm install && pnpm run build`
- Publish directory: `src/frontend/dist`
- Add environment variables

**Live at:** `argi-ai.netlify.app`

---

## 🐙 GitHub Pages

### Setup (One-time)

#### 1️⃣ Enable GitHub Pages
- GitHub Repo → Settings → Pages
- Source: GitHub Actions
- Branch: main (or your default)

#### 2️⃣ Commit Workflow
The workflows are already configured! Just commit:
```bash
git add .
git commit -m "Add deployment files"
git push
```

**Automatic deploy on every push!**

---

## 📋 Pre-Deployment Checklist

### ✅ Before Any Deployment

```bash
# 1. Install dependencies
pnpm install

# 2. Generate bindings
pnpm bindgen

# 3. Type check
pnpm typecheck

# 4. Lint
pnpm check

# 5. Build locally (verify it works)
pnpm build

# 6. Verify dist exists
ls src/frontend/dist/index.html
```

---

## 🔑 API Keys Setup

### Get Free Tier Keys

1. **Groq AI** (LLM)
   - Go: [console.groq.com](https://console.groq.com)
   - Free ✅

2. **Google Gemini** (LLM)
   - Go: [aistudio.google.com](https://aistudio.google.com)
   - Free ✅

3. **OpenWeather** (Weather)
   - Go: [openweathermap.org/api](https://openweathermap.org/api)
   - Free tier: 1,000 calls/day ✅

4. **Supabase** (Database)
   - Go: [supabase.com](https://supabase.com)
   - Free tier included ✅

5. **Google Maps** (Mapping)
   - Go: [console.cloud.google.com](https://console.cloud.google.com)
   - $200/month credit ✅

### Set Environment Variables

**Local Development:**
```bash
# Create .env.local
cp .env.production .env.local
# Edit .env.local with your keys
```

**Production (Cloudflare):**
```bash
wrangler pages secret put VITE_GROQ_API_KEY
# Paste key, press Ctrl+D
```

---

## 🚀 Automated Deployment Scripts

### Linux/Mac
```bash
bash scripts/deploy-cloudflare.sh
```

### Windows
```cmd
scripts\deploy-cloudflare.bat
```

These scripts handle:
- ✅ Dependency installation
- ✅ Type checking
- ✅ Linting
- ✅ Building
- ✅ Deployment

---

## 📊 Verify Deployment

### Check Build Output
```bash
# Should see:
# - dist/index.html ✅
# - dist/assets/ ✅
# - dist/env.json ✅
# - dist/_redirects ✅

ls -la src/frontend/dist/
```

### Check Live Site
```bash
# Cloudflare
curl https://argi-ai.pages.dev/

# Should return HTML
```

### Monitor Logs (Cloudflare)
```bash
wrangler pages tail
```

---

## 🔄 Redeployment

### After Making Changes

#### Cloudflare
```bash
pnpm build
wrangler pages deploy src/frontend/dist/
```

#### Vercel
```bash
vercel --prod
```

#### Netlify
```bash
pnpm build
netlify deploy --prod --dir=src/frontend/dist
```

---

## ❌ Troubleshooting

### "404 on routes"
```bash
# SPA routing issue - check _redirects
cat src/frontend/dist/_redirects

# Should show:
# /*  /index.html  200

# If missing, rebuild:
pnpm build
```

### "Environment variables not loading"
```bash
# Check they're set
wrangler pages secret list

# Verify build includes env
cat src/frontend/dist/env.json

# Check frontend loads them
# Browser DevTools Console:
# console.log(import.meta.env.VITE_GROQ_API_KEY)
```

### "ICP Backend not connecting"
```bash
# Check canister ID
echo $VITE_CANISTER_ID_BACKEND

# Test connection
curl https://ic0.app/...

# Check browser console for CORS errors
```

### Build fails locally
```bash
# Clear and retry
rm -rf node_modules pnpm-lock.yaml
pnpm install
pnpm build
```

---

## 📚 Detailed Guides

- **[Cloudflare Quick Start](./CLOUDFLARE_QUICK_START.md)** - 5-minute deploy
- **[Cloudflare Deployment Checklist](./CLOUDFLARE_DEPLOYMENT_CHECKLIST.md)** - Complete guide
- **[Environment Variables](./ENVIRONMENT_VARIABLES.md)** - Get API keys
- **[Original Setup](./CLOUDFLARE_SETUP.md)** - Detailed walkthrough

---

## 🎯 Deployment Comparison

| Feature | Cloudflare | Vercel | Netlify | GitHub Pages |
|---------|-----------|--------|---------|-------------|
| Speed | ⚡⚡⚡ | ⚡⚡⚡ | ⚡⚡ | ⚡ |
| Cost | Free | Free | Free | Free |
| Uptime | 99.95% | 99.9% | 99.9% | 99.9% |
| Edge Functions | ✅ | ✅ | ✅ | ❌ |
| Custom Domain | ✅ | ✅ | ✅ | ✅ |
| Environment Vars | ✅ | ✅ | ✅ | 🟡 Limited |
| ICP Support | ✅ Best | ✅ | ✅ | ✅ |

---

## 💡 Pro Tips

### Tip 1: Use Git Integration
Deployment automatically triggers on every push!

### Tip 2: Monitor Performance
- Cloudflare: Dashboard → Analytics
- Vercel: Dashboard → Analytics
- Check Core Web Vitals regularly

### Tip 3: Rollback If Needed
```bash
# Cloudflare
wrangler pages rollback

# Vercel
vercel rollback

# Netlify
# Dashboard → Deploys → click previous → Publish
```

### Tip 4: Custom Domain
Purchase domain from:
- Namecheap
- GoDaddy
- Cloudflare Registrar (cheapest)

Then point nameservers to your platform!

### Tip 5: Automate Everything
Set up GitHub Actions for automatic:
- Testing
- Building
- Deploying

Already configured in `.github/workflows/`

---

## 🆘 Get Help

### Cloudflare
- Docs: [developers.cloudflare.com](https://developers.cloudflare.com)
- Community: [community.cloudflare.com](https://community.cloudflare.com)

### Wrangler CLI
- Docs: [developers.cloudflare.com/workers/wrangler](https://developers.cloudflare.com/workers/wrangler/)
- Issues: [github.com/cloudflare/wrangler2](https://github.com/cloudflare/wrangler2)

### ICP/Motoko
- Docs: [internetcomputer.org/docs](https://internetcomputer.org/docs)
- Forum: [forum.dfinity.org](https://forum.dfinity.org)

---

## ✅ Deployment Checklist

- [ ] Prerequisites installed (Node, pnpm, wrangler)
- [ ] Code committed to Git
- [ ] `.env.production` configured
- [ ] `pnpm build` works locally
- [ ] `dist/` folder verified
- [ ] Platform authenticated
- [ ] First deployment successful
- [ ] Environment variables added
- [ ] Site accessible and working
- [ ] Custom domain configured (optional)
- [ ] Monitoring setup (optional)
- [ ] Team notified of live link

---

**Ready to deploy? Pick a platform above and get started!** 🚀

**Need help?** See the detailed guides or check the troubleshooting section.

**Last Updated:** 2026-04-24
**Status:** ✅ Production Ready
