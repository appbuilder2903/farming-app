#!/bin/bash

# ARGI-AI Cloudflare Deployment Script
# This script automates the deployment process to Cloudflare Pages

set -e

echo "🚀 ARGI-AI Cloudflare Deployment Script"
echo "========================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check prerequisites
echo -e "${BLUE}📋 Checking prerequisites...${NC}"

if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    exit 1
fi

if ! command -v pnpm &> /dev/null; then
    echo -e "${RED}❌ pnpm is not installed. Run: npm install -g pnpm${NC}"
    exit 1
fi

if ! command -v wrangler &> /dev/null; then
    echo -e "${YELLOW}⚠️  Wrangler CLI not found. Installing...${NC}"
    npm install -g @cloudflare/wrangler
fi

echo -e "${GREEN}✅ All prerequisites installed${NC}"

# Check authentication
echo ""
echo -e "${BLUE}🔐 Checking Cloudflare authentication...${NC}"
if ! wrangler whoami > /dev/null 2>&1; then
    echo -e "${YELLOW}⚠️  Not authenticated. Starting Cloudflare login...${NC}"
    wrangler login
fi
echo -e "${GREEN}✅ Authenticated with Cloudflare${NC}"

# Step 1: Install dependencies
echo ""
echo -e "${BLUE}📦 Installing dependencies...${NC}"
pnpm install --prefer-offline
echo -e "${GREEN}✅ Dependencies installed${NC}"

# Step 2: Generate bindings
echo ""
echo -e "${BLUE}🔗 Generating backend bindings...${NC}"
pnpm bindgen || echo -e "${YELLOW}⚠️  Warning: Bindgen skipped${NC}"
echo -e "${GREEN}✅ Bindings ready${NC}"

# Step 3: Type check
echo ""
echo -e "${BLUE}🔍 Type checking...${NC}"
echo "🔍 Running type checks..."
pnpm typecheck || {
    echo -e "${RED}❌ Type check failed${NC}"
    exit 1
}
echo -e "${GREEN}✅ Type check passed${NC}"

# Step 4: Lint check
echo ""
echo "🧹 Running linter..."
pnpm check || echo -e "${YELLOW}⚠️  Lint warnings found${NC}"

# Step 5: Build
echo ""
echo "🏗️  Building project..."
pnpm build || {
    echo -e "${RED}❌ Build failed${NC}"
    exit 1
}
echo -e "${GREEN}✅ Build successful${NC}"

# Step 6: Verify build output
echo ""
echo "📁 Verifying build output..."
if [ ! -d "src/frontend/dist" ]; then
    echo -e "${RED}❌ Frontend dist directory not found${NC}"
    exit 1
fi

if [ ! -f "src/frontend/dist/index.html" ]; then
    echo -e "${RED}❌ index.html not found in dist${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Build output verified${NC}"

# Step 7: Check if _redirects exists
if [ ! -f "src/frontend/_redirects" ]; then
    echo -e "${YELLOW}⚠️  _redirects file not found${NC}"
fi

# Step 8: Deploy
echo ""
echo "🚀 Deploying to Cloudflare Pages..."
echo "  Enter your Cloudflare credentials when prompted."
echo ""

wrangler pages deploy src/frontend/dist/

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ Deployment successful!${NC}"
    echo ""
    echo "📍 Your site is now live!"
    echo "🌐 Visit: https://argi-ai.pages.dev"
    echo ""
    echo "⚡ Next steps:"
    echo "  1. Set environment variables:"
    echo "     wrangler pages secret put VITE_GROQ_API_KEY"
    echo "     wrangler pages secret put VITE_GEMINI_API_KEY"
    echo "     ... (repeat for all API keys)"
    echo ""
    echo "  2. Monitor deployment:"
    echo "     wrangler pages deployment list"
    echo ""
else
    echo -e "${RED}❌ Deployment failed${NC}"
    exit 1
fi
