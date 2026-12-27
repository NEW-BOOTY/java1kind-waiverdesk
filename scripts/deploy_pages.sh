#!/usr/bin/env bash
# Copyright © 2026 Devin B. Royal. All Rights Reserved.
# WaiverDesk — Cloudflare Pages deploy (Phase 5).
# Usage: bash scripts/deploy_pages.sh <project-name>
#   e.g. bash scripts/deploy_pages.sh waiverdesk
# Stages a clean copy of dist/ (no caches), then deploys with wrangler.
# Requires CLOUDFLARE_API_TOKEN in the environment (use the custom.cloudflare
# surrogate per the workspace lesson: extract via dynamic_credentials on a
# dummy request; the egress authd swaps it for the real token).
# This script is NOT run automatically; deployment is a deliberate step
# after the domain is registered and the custom domain is attached in the
# Cloudflare dashboard/API (POST /accounts/{acct}/pages/projects/{name}/domains).
set -euo pipefail
PROJECT="${1:?usage: deploy_pages.sh <pages-project-name>}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
STAGE="/tmp/waiverdesk-pages-stage"
cd "$ROOT"
# Production canonical domain (Devin's pick, 2026-10-27): subdomain of quotiesai.com.
export SITE_URL="${SITE_URL:-https://waiver-desk.quotiesai.com}"
npm run build
rm -rf "$STAGE"
mkdir -p "$STAGE"
cp -r dist/. "$STAGE"/
# Pages Functions ship inside the deploy directory.
if [ -d functions ]; then cp -r functions "$STAGE"/functions; fi
echo "staged: $(find "$STAGE" -type f | wc -l) files"
npx --yes wrangler@3 pages deploy "$STAGE" --project-name "$PROJECT" --commit-dirty=true
echo "deployed project: $PROJECT"
# Copyright © 2026 Devin B. Royal. All Rights Reserved.
