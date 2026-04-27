# 🚀 Deploy cropwis.ai via Netlify Drop

## Quick Deployment (3 Steps)

### Step 1: Build the Project
```bash
cd C:\Users\NEO\Desktop\ARGI-AI-COMPLETE
pnpm install
pnpm build
```

### Step 2: Open Netlify Drop
Go to: https://app.netlify.com/drop

### Step 3: Drag and Drop
Drag the entire `src/frontend/dist` folder into the Netlify Drop zone

That's it! Your site will be live in seconds. 🎉

---

## What is Netlify Drop?

Netlify Drop is the fastest way to deploy static sites:
- No configuration needed
- No Git required
- Drag and drop deployment
- Automatic HTTPS
- Global CDN

---

## Verification

After deployment:
1. Your site will be live at a random URL like: `https://random-name-12345.netlify.app`
2. You can change the site name in Netlify Dashboard
3. Test the SPA routing - visit any route (e.g., `/dashboard`) - it should load correctly

---

## Custom Domain (Optional)

1. Go to your site in Netlify Dashboard
2. Click **Domain settings**
3. Click **Add custom domain**
4. Enter your domain (e.g., `cropwis.ai`)
5. Update DNS records as instructed

---

## Environment Variables

If your app requires environment variables:
1. Go to Site settings → Environment variables
2. Add your variables:
   - `VITE_GROQ_API_KEY`
   - `VITE_GEMINI_API_KEY`
   - `VITE_OPENWEATHER_API_KEY`
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_GOOGLE_API_KEY`
3. Redeploy the site

---

## Troubleshooting

### Blank page on deployment
- Check browser console for errors (F12)
- Verify all files were uploaded
- Check that `index.html` exists in the root

### SPA routing not working
- Make sure `_redirects` file is in the dist folder
- File should contain: `/* /index.html 200`

### Images not loading
- Verify logo.jpg exists in the dist folder
- Check file paths in the browser network tab

---

## Re-Deploying

To update your site:
1. Make changes locally
2. Run `pnpm build`
3. Drag and drop the new `dist` folder to Netlify Drop
4. It will automatically update your existing site

---

## Current Build Status

✅ Build completed successfully
✅ dist folder ready
✅ _redirects file configured for SPA routing
✅ Logo uploaded
✅ All assets included

**Ready to deploy! 🚀**
