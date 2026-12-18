#!/usr/bin/env bash
# Seeds medislot_e2e and serves the stack the way the P8/P9 suites test it:
# API on 4000 (NODE_ENV=test, login limit raised), production builds of the website (5173) and panel (5174).
set -euo pipefail
cd "$(dirname "$0")/../.."
export NODE_ENV=test PORT=4000 MONGODB_URI=mongodb://127.0.0.1:27017/medislot_e2e LOGIN_RATE_LIMIT_MAX=100000
node scripts/seed.mjs
npm run build --workspace frontend >/dev/null
npm run build --workspace admin >/dev/null
npx concurrently --kill-others --names api,web,admin \
  "node backend/src/server.js" \
  "npm run preview --workspace frontend" \
  "npm run preview --workspace admin"
