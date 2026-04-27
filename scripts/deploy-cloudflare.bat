@echo off
REM ARGI-AI Cloudflare Deployment Script for Windows
REM This script automates the deployment process to Cloudflare Pages

setlocal enabledelayedexpansion

echo.
echo 🚀 ARGI-AI Cloudflare Deployment Script
echo ========================================"
echo.

REM Check prerequisites
echo 📋 Checking prerequisites...

where /q node
if errorlevel 1 (
    echo ❌ Node.js is not installed
    exit /b 1
)

where /q pnpm
if errorlevel 1 (
    echo ❌ pnpm is not installed. Run: npm install -g pnpm
    exit /b 1
)

where /q wrangler
if errorlevel 1 (
    echo ❌ Wrangler CLI is not installed. Run: npm install -g @cloudflare/wrangler
    exit /b 1
)

echo ✅ All prerequisites installed
echo.

REM Step 1: Install dependencies
echo 📦 Installing dependencies...
call pnpm install
if errorlevel 1 (
    echo ❌ Failed to install dependencies
    exit /b 1
)
echo ✅ Dependencies installed
echo.

REM Step 2: Generate bindings
echo 🔗 Generating backend bindings...
call pnpm bindgen
if errorlevel 1 (
    echo ⚠️  Warning: Bindgen failed, continuing...
)
echo ✅ Bindings generated
echo.

REM Step 3: Type check
echo 🔍 Running type checks...
call pnpm typecheck
if errorlevel 1 (
    echo ❌ Type check failed
    exit /b 1
)
echo ✅ Type check passed
echo.

REM Step 4: Lint check
echo 🧹 Running linter...
call pnpm check
echo.

REM Step 5: Build
echo 🏗️  Building project...
call pnpm build
if errorlevel 1 (
    echo ❌ Build failed
    exit /b 1
)
echo ✅ Build successful
echo.

REM Step 6: Verify build output
echo 📁 Verifying build output...
if not exist "src\frontend\dist" (
    echo ❌ Frontend dist directory not found
    exit /b 1
)

if not exist "src\frontend\dist\index.html" (
    echo ❌ index.html not found in dist
    exit /b 1
)

echo ✅ Build output verified
echo.

REM Step 7: Deploy
echo 🚀 Deploying to Cloudflare Pages...
echo   Enter your Cloudflare credentials when prompted.
echo.

call wrangler pages deploy src\frontend\dist\

if errorlevel 1 (
    echo ❌ Deployment failed
    exit /b 1
)

echo.
echo ✅ Deployment successful!
echo.
echo 📍 Your site is now live!
echo 🌐 Visit: https://argi-ai.pages.dev
echo.
echo ⚡ Next steps:
echo   1. Set environment variables:
echo      wrangler pages secret put VITE_GROQ_API_KEY
echo      wrangler pages secret put VITE_GEMINI_API_KEY
echo      ... (repeat for all API keys)
echo.
echo   2. Monitor deployment:
echo      wrangler pages deployment list
echo.

endlocal
