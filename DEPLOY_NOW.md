# 🚀 CLOUDFLARE DEPLOYMENT - 3 COMMANDS

## ⚡ Deploy Now (30 seconds)

```bash
# 1. Authenticate with Cloudflare (first time only)
wrangler login

# 2. Build
pnpm build

# 3. Deploy
wrangler pages deploy src/frontend/dist/ --project-name=argi-ai
```

**Done!** Your app is live at: `https://argi-ai.<username>.pages.dev`

---

## 🔗 Add Custom Domain

In **Cloudflare Dashboard**:
- Pages → argi-ai → Custom domains
- Add your domain (e.g., argi-ai.com)
- Follow DNS setup instructions

---

## 📚 Full Guide

See **CLOUDFLARE_READY_TO_DEPLOY.md** for:
- Environment variable setup
- Git integration for auto-deploy
- Troubleshooting
- Post-deployment verification
