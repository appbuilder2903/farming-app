# 🚀 ARGI-AI Cloudflare Deployment Checklist

## Pre-Deployment Setup (One-time)

### ✅ Prerequisites
- [ ] Node.js 16+ installed
- [ ] pnpm installed (`npm install -g pnpm`)
- [ ] Wrangler CLI installed (`npm install -g @cloudflare/wrangler`)
- [ ] Cloudflare account created
- [ ] Git repository initialized

### ✅ Environment Configuration
- [ ] Copy `.env.production` and fill in all API keys:
  ```bash
  VITE_GROQ_API_KEY=your_key_here
  VITE_GEMINI_API_KEY=your_key_here
  VITE_OPENWEATHER_API_KEY=your_key_here
  VITE_SUPABASE_URL=your_url_here
  VITE_SUPABASE_ANON_KEY=your_key_here
  VITE_GOOGLE_API_KEY=your_key_here
  ```
- [ ] Set your ICP Canister ID in environment variables
- [ ] Verify `wrangler.toml` has your Cloudflare account ID

### ✅ Cloudflare Configuration
- [ ] Create/link Cloudflare Pages project:
  ```bash
  wrangler pages project create argi-ai
  ```
- [ ] Update `wrangler.toml`:
  - `account_id` = Your Cloudflare Account ID (find in Settings → Account)
  - `zone_id` = Your Zone ID (if using custom domain)

---

## Pre-Deployment Checks

### ✅ Local Build Verification
```bash
# 1. Install dependencies
pnpm install

# 2. Generate backend bindings
pnpm bindgen

# 3. Run type check
pnpm typecheck

# 4. Build locally
pnpm build

# 5. Verify frontend dist output
ls -la src/frontend/dist/
```

### ✅ Code Quality Checks
- [ ] Run linter: `pnpm fix`
- [ ] Verify no TypeScript errors: `pnpm typecheck`
- [ ] Test critical features locally: `cd src/frontend && pnpm dev`

---

## Deployment Process

### Option 1: Deploy via Wrangler CLI (Recommended)

```bash
# 1. Authenticate with Cloudflare
wrangler login

# 2. Build the project
pnpm build

# 3. Deploy frontend to Cloudflare Pages
wrangler pages deploy src/frontend/dist/

# 4. Set environment variables
wrangler pages secret put VITE_GROQ_API_KEY
wrangler pages secret put VITE_GEMINI_API_KEY
# ... repeat for all secrets
```

### Option 2: Deploy via Git Integration (Easier for CI/CD)

1. Push code to GitHub/GitLab
2. In Cloudflare Dashboard:
   - Go to Pages
   - Create new project → Connect Git
   - Select `argi-ai-COMPLETE` repository
   - Configure build settings:
     - **Build command**: `pnpm install && pnpm run build`
     - **Build output directory**: `src/frontend/dist`
   - Add environment variables in Settings → Environment variables
   - Save and deploy

### Option 3: Deploy via Cloudflare Dashboard

1. Go to Pages → Create a project → Direct upload
2. Upload `src/frontend/dist/` folder
3. Configure project settings
4. Add environment variables
5. Publish

---

## Post-Deployment Verification

### ✅ Functionality Tests
- [ ] Site loads at `https://argi-ai.pages.dev`
- [ ] All routes work (check React Router)
- [ ] API calls to backend work (check ICP connection)
- [ ] Environment variables loaded correctly
- [ ] Images and assets load properly
- [ ] Responsive design works on mobile
- [ ] PWA/offline features work (if enabled)

### ✅ Performance Checks
- [ ] Run Lighthouse audit
- [ ] Check Core Web Vitals
- [ ] Verify caching headers are set
- [ ] Check bundle size: `npm run analyze`

### ✅ Security Checks
- [ ] Verify security headers are present
- [ ] Check CORS configuration
- [ ] Verify API keys are not exposed
- [ ] Test authentication flow

---

## Troubleshooting

### Build Fails
```bash
# Clear cache and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install

# Check for syntax errors
pnpm typecheck

# Try building locally first
pnpm build
```

### Environment Variables Not Loading
```bash
# Verify env file is in dist
cat src/frontend/dist/env.json

# Check Cloudflare environment variables are set
wrangler pages secret list

# Verify frontend code reads from env correctly
grep -r "import.meta.env" src/frontend/src
```

### Routes Not Working (404 errors)
- [ ] Verify `_redirects` file is in `src/frontend/dist/`
- [ ] Check that `_redirects` has correct redirect rules
- [ ] Clear Cloudflare cache: Dashboard → Caching → Purge cache

### ICP Backend Connection Issues
- [ ] Verify canister ID is correct
- [ ] Check ICP network status: `https://status.internetcomputer.org`
- [ ] Verify CORS is enabled on backend
- [ ] Check browser console for connection errors

---

## Monitoring & Maintenance

### ✅ Set Up Monitoring
- [ ] Enable Cloudflare Analytics
- [ ] Set up error tracking (Sentry/LogRocket)
- [ ] Monitor API usage
- [ ] Set up uptime monitoring

### ✅ Scheduled Tasks
- [ ] Weekly: Check error logs
- [ ] Weekly: Monitor performance metrics
- [ ] Monthly: Update dependencies: `pnpm update`
- [ ] Monthly: Review and rotate API keys

---

## Rollback Process

If deployment has issues:

```bash
# Rollback to previous version
wrangler pages rollback

# Or manually deploy previous build
wrangler pages deploy src/frontend/dist/ --commit-hash <hash>

# For Git-based deployments
# Click "Deployments" → Find previous → "Rollback"
```

---

## Quick Reference Commands

```bash
# Full deployment workflow
pnpm install
pnpm bindgen
pnpm typecheck
pnpm build
wrangler pages deploy src/frontend/dist/

# Set environment variable
wrangler pages secret put VAR_NAME

# List all secrets
wrangler pages secret list

# Check deployment status
wrangler pages deployment list

# View logs
wrangler pages tail

# Rollback
wrangler pages rollback
```

---

## Additional Resources

- [Cloudflare Pages Docs](https://developers.cloudflare.com/pages/)
- [Wrangler CLI Docs](https://developers.cloudflare.com/workers/cli-wrangler/)
- [ICP Deployment Guide](https://internetcomputer.org/)
- [Internet Identity for Auth](https://identity.internetcomputer.org/)

---

**Deployment Status**: ✅ Ready
**Last Updated**: 2026-04-24
**Maintained By**: ARGI-AI Team
