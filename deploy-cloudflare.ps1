# Cloudflare Pages Deployment Script for cropwis.ai
# This script automates the deployment process to Cloudflare Pages

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "cropwis.ai Cloudflare Deployment Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if wrangler is installed
Write-Host "Checking for Wrangler CLI..." -ForegroundColor Yellow
$wranglerInstalled = Get-Command wrangler -ErrorAction SilentlyContinue
if (-not $wranglerInstalled) {
    Write-Host "Wrangler CLI not found. Installing..." -ForegroundColor Red
    npm install -g @cloudflare/wrangler
} else {
    Write-Host "Wrangler CLI found." -ForegroundColor Green
}
Write-Host ""

# Authenticate with Cloudflare
Write-Host "Authenticating with Cloudflare..." -ForegroundColor Yellow
Write-Host "This will open your browser for authentication." -ForegroundColor Cyan
wrangler login
Write-Host ""

# Install dependencies
Write-Host "Installing dependencies..." -ForegroundColor Yellow
pnpm install --prefer-offline
Write-Host ""

# Generate backend bindings
Write-Host "Generating backend bindings..." -ForegroundColor Yellow
pnpm bindgen
Write-Host ""

# Build the project
Write-Host "Building the project..." -ForegroundColor Yellow
pnpm build
Write-Host ""

# Check if build succeeded
if (Test-Path "src/frontend/dist/index.html") {
    Write-Host "Build successful!" -ForegroundColor Green
} else {
    Write-Host "Build failed! dist/index.html not found." -ForegroundColor Red
    exit 1
}
Write-Host ""

# Deploy to Cloudflare Pages
Write-Host "Deploying to Cloudflare Pages..." -ForegroundColor Yellow
Write-Host "Project name: cropwis-ai" -ForegroundColor Cyan
Write-Host "Output directory: src/frontend/dist" -ForegroundColor Cyan
Write-Host ""

wrangler pages deploy src/frontend/dist/ --project-name=cropwis-ai

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Deployment Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Your app should be live at: https://cropwis-ai.pages.dev" -ForegroundColor Cyan
Write-Host ""
Write-Host "Don't forget to set environment variables in Cloudflare Dashboard:" -ForegroundColor Yellow
Write-Host "- VITE_GROQ_API_KEY" -ForegroundColor White
Write-Host "- VITE_GEMINI_API_KEY" -ForegroundColor White
Write-Host "- VITE_OPENWEATHER_API_KEY" -ForegroundColor White
Write-Host "- VITE_SUPABASE_URL" -ForegroundColor White
Write-Host "- VITE_SUPABASE_ANON_KEY" -ForegroundColor White
Write-Host "- VITE_GOOGLE_API_KEY" -ForegroundColor White
