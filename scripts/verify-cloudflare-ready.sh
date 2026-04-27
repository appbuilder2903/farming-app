#!/bin/bash

# ARGI-AI Cloudflare Deployment Verification Script
# This script checks if the project is ready for deployment to Cloudflare Pages

echo "🔍 ARGI-AI - Cloudflare Deployment Verification"
echo "=============================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

PASSED=0
FAILED=0
WARNINGS=0

# Helper functions
pass() {
    echo -e "${GREEN}✅ PASS${NC}: $1"
    ((PASSED++))
}

fail() {
    echo -e "${RED}❌ FAIL${NC}: $1"
    ((FAILED++))
}

warn() {
    echo -e "${YELLOW}⚠️  WARN${NC}: $1"
    ((WARNINGS++))
}

# Check 1: Node.js version
echo -e "${BLUE}1. Node.js Environment${NC}"
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    pass "Node.js installed: $NODE_VERSION"
else
    fail "Node.js not found"
fi

# Check 2: pnpm
echo ""
echo -e "${BLUE}2. Package Manager${NC}"
if command -v pnpm &> /dev/null; then
    PNPM_VERSION=$(pnpm -v)
    pass "pnpm installed: $PNPM_VERSION"
else
    fail "pnpm not found. Run: npm install -g pnpm"
fi

# Check 3: Wrangler
echo ""
echo -e "${BLUE}3. Cloudflare Wrangler${NC}"
if command -v wrangler &> /dev/null; then
    WRANGLER_VERSION=$(wrangler -v)
    pass "Wrangler installed: $WRANGLER_VERSION"
else
    warn "Wrangler not installed. Install with: npm install -g @cloudflare/wrangler"
fi

# Check 4: Project structure
echo ""
echo -e "${BLUE}4. Project Structure${NC}"
if [ -f "package.json" ]; then
    pass "Root package.json exists"
else
    fail "Root package.json missing"
fi

if [ -f "src/frontend/package.json" ]; then
    pass "Frontend package.json exists"
else
    fail "Frontend package.json missing"
fi

if [ -d "src/backend" ]; then
    pass "Backend directory exists"
else
    fail "Backend directory missing"
fi

# Check 5: Build files
echo ""
echo -e "${BLUE}5. Build Configuration${NC}"
if [ -f "wrangler.toml" ]; then
    pass "wrangler.toml exists"
else
    fail "wrangler.toml missing"
fi

if [ -f "src/frontend/vite.config.js" ]; then
    pass "Vite config exists"
else
    fail "Vite config missing"
fi

if [ -f "src/frontend/_redirects" ]; then
    pass "Cloudflare _redirects exists (SPA routing)"
else
    warn "_redirects file missing (SPA routing may not work)"
fi

# Check 6: Dependencies
echo ""
echo -e "${BLUE}6. Dependencies${NC}"
if [ -d "node_modules" ]; then
    pass "Root node_modules exists"
else
    warn "Root node_modules not found. Run: pnpm install"
fi

if [ -d "src/frontend/node_modules" ]; then
    pass "Frontend node_modules exists"
else
    warn "Frontend node_modules not found. Run: pnpm install"
fi

# Check 7: Build artifacts
echo ""
echo -e "${BLUE}7. Build Artifacts${NC}"
if [ -d "src/frontend/dist" ]; then
    FILE_COUNT=$(find src/frontend/dist -type f | wc -l)
    pass "Frontend dist/ exists ($FILE_COUNT files)"
else
    warn "Frontend dist/ not found. Run: pnpm build"
fi

if [ -d "src/backend/dist" ]; then
    pass "Backend dist/ exists"
else
    warn "Backend dist/ not found. Run: pnpm build"
fi

# Check 8: Git
echo ""
echo -e "${BLUE}8. Git Repository${NC}"
if [ -d ".git" ]; then
    pass "Git repository initialized"
    GIT_BRANCH=$(git branch --show-current)
    pass "Current branch: $GIT_BRANCH"
else
    warn "Not a git repository"
fi

# Check 9: Environment files
echo ""
echo -e "${BLUE}9. Environment Configuration${NC}"
if [ -f ".env.production" ]; then
    pass ".env.production exists"
else
    warn ".env.production not found"
fi

if [ -f "src/frontend/env.json" ]; then
    pass "Frontend env.json exists"
else
    warn "Frontend env.json not found"
fi

# Summary
echo ""
echo "=============================================="
echo -e "${BLUE}Summary${NC}"
echo "=============================================="
echo -e "${GREEN}Passed: $PASSED${NC}"
if [ $WARNINGS -gt 0 ]; then
    echo -e "${YELLOW}Warnings: $WARNINGS${NC}"
fi
if [ $FAILED -gt 0 ]; then
    echo -e "${RED}Failed: $FAILED${NC}"
fi

echo ""
if [ $FAILED -eq 0 ]; then
    if [ $WARNINGS -eq 0 ]; then
        echo -e "${GREEN}✅ All checks passed! Project is ready for deployment.${NC}"
        exit 0
    else
        echo -e "${YELLOW}⚠️  Project is ready, but address warnings for best results.${NC}"
        exit 0
    fi
else
    echo -e "${RED}❌ Fix errors before deploying.${NC}"
    exit 1
fi
