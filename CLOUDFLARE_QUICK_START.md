# 🚀 CLOUDFLARE DEPLOYMENT QUICK START

## ⚡ Deploy in 5 Minutes

### Step 1: Install Tools
```bash
# Install Wrangler (Cloudflare CLI)
npm install -g wrangler

# Or using pnpm
pnpm add -g wrangler
```

### Step 2: Authenticate
```bash
wrangler login
```
This opens your browser to authenticate with Cloudflare.

### Step 3: Build & Deploy
```bash
# From project root
pnpm install
pnpm run build
wrangler pages deploy src/frontend/dist/
```

That's it! Your site is now live! 🎉

---

## 🔑 Environment Variables (Important!)

After deployment, add your API keys to Cloudflare Pages:

```bash
# Add each key one by one
wrangler pages secret put VITE_GROQ_API_KEY
wrangler pages secret put VITE_GEMINI_API_KEY
wrangler pages secret put VITE_OPENWEATHER_API_KEY
wrangler pages secret put VITE_SUPABASE_URL
wrangler pages secret put VITE_SUPABASE_ANON_KEY
wrangler pages secret put VITE_GOOGLE_API_KEY
```

Get free API keys from:
- **Groq API** → [console.groq.com](https://console.groq.com)
- **Gemini API** → [aistudio.google.com](https://aistudio.google.com)
- **OpenWeather** → [openweathermap.org/api](https://openweathermap.org/api)
- **Supabase** → [supabase.com](https://supabase.com)

---

## 📊 Verify Deployment

```bash
# Check deployment status
wrangler pages deployment list

# View live site
open https://argi-ai.pages.dev

# View logs (real-time)
wrangler pages tail
```

---

## 🌐 Set Custom Domain (Optional)

1. Go to Cloudflare Dashboard
2. Navigate to Pages → Your Project
3. Settings → Domains & DNS
4. Add your custom domain

---

## 🔄 Re-deploy

Whenever you make changes:

```bash
pnpm build
wrangler pages deploy src/frontend/dist/
```

Or enable Git integration for automatic deployments!

---

## ❓ Troubleshooting

### "404 on routes" → Routes not working?
- The `_redirects` file handles SPA routing
- Check it was deployed: `cat src/frontend/dist/_redirects`
- Redeploy with `wrangler pages deploy`

### "Environment variables not found"?
- Verify they're set: `wrangler pages secret list`
- Check frontend is reading them correctly
- Redeploy after adding secrets

### "API calls failing"?
- Check ICP canister ID is correct
- Verify CORS is enabled on backend
- Check browser console for errors

---

**Need help?** See [CLOUDFLARE_DEPLOYMENT_CHECKLIST.md](./CLOUDFLARE_DEPLOYMENT_CHECKLIST.md) for detailed guide.
