#!/usr/bin/env node

/**
 * ARGI-AI Deployment Files Verification Script
 * Checks that all deployment files are in place
 */

const fs = require('fs');
const path = require('path');

const requiredFiles = [
  // Core config
  { path: 'wrangler.toml', type: 'config', desc: 'Cloudflare Pages config' },
  { path: '.env.production', type: 'config', desc: 'Production environment template' },
  { path: 'src/frontend/_redirects', type: 'config', desc: 'SPA routing' },
  { path: 'src/frontend/public/_headers', type: 'config', desc: 'Security headers' },
  
  // Documentation
  { path: 'DEPLOYMENT.md', type: 'doc', desc: 'Master deployment guide' },
  { path: 'CLOUDFLARE_QUICK_START.md', type: 'doc', desc: 'Quick start (5 min)' },
  { path: 'CLOUDFLARE_DEPLOYMENT_CHECKLIST.md', type: 'doc', desc: 'Detailed checklist' },
  { path: 'ENVIRONMENT_VARIABLES.md', type: 'doc', desc: 'API keys setup' },
  
  // Scripts
  { path: 'scripts/deploy-cloudflare.sh', type: 'script', desc: 'Linux/Mac deployment' },
  { path: 'scripts/deploy-cloudflare.bat', type: 'script', desc: 'Windows deployment' },
  
  // Alternative platforms
  { path: 'vercel.json', type: 'config', desc: 'Vercel deployment config' },
  { path: 'netlify.toml', type: 'config', desc: 'Netlify deployment config' },
  
  // CI/CD
  { path: '.github/workflows/build-test.yml', type: 'ci', desc: 'Build & test workflow' },
  { path: '.github/workflows/deploy-cloudflare.yml', type: 'ci', desc: 'Deploy workflow' },
];

console.log('\n🚀 ARGI-AI DEPLOYMENT FILES VERIFICATION\n');
console.log('=' .repeat(60));

let found = 0;
let missing = 0;

// Group by type
const byType = {};
requiredFiles.forEach(file => {
  if (!byType[file.type]) byType[file.type] = [];
  byType[file.type].push(file);
});

// Check files
Object.entries(byType).forEach(([type, files]) => {
  console.log(`\n📂 ${type.toUpperCase()}\n`);
  
  files.forEach(file => {
    const fullPath = path.join(process.cwd(), file.path);
    const exists = fs.existsSync(fullPath);
    
    if (exists) {
      found++;
      console.log(`  ✅ ${file.path}`);
      console.log(`     └─ ${file.desc}`);
    } else {
      missing++;
      console.log(`  ❌ ${file.path}`);
      console.log(`     └─ ${file.desc}`);
    }
  });
});

// Summary
console.log('\n' + '='.repeat(60));
console.log(`\n📊 SUMMARY\n`);
console.log(`  ✅ Found:   ${found}/${requiredFiles.length}`);
console.log(`  ❌ Missing: ${missing}/${requiredFiles.length}`);

if (missing === 0) {
  console.log(`\n${'✅'.repeat(10)}`);
  console.log(`\n🎉 ALL DEPLOYMENT FILES ARE IN PLACE!\n`);
  console.log('You are ready to deploy. Next steps:\n');
  console.log('1. Read: cat DEPLOYMENT.md');
  console.log('2. Setup: Follow CLOUDFLARE_QUICK_START.md');
  console.log('3. Deploy: bash scripts/deploy-cloudflare.sh (or .bat on Windows)');
  console.log('4. Verify: Check your site at https://argi-ai.pages.dev\n');
} else {
  console.log(`\n⚠️  Some files are missing. Please ensure all files were created.\n`);
  process.exit(1);
}

console.log('=' .repeat(60) + '\n');
