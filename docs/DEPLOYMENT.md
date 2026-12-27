<!-- Copyright © 2026 Devin B. Royal. All Rights Reserved. -->
# WaiverDesk — Deployment

## Local (no Docker — the default, first-class path)
```bash
./start.sh        # npm install, then astro dev
npm run build     # static build to dist/
npm run preview   # serve dist/ locally
```
Docker is optional and not required; no Docker files are needed to run or build this site.

## Cloudflare Pages (target — owner account required, NOT done in Phase 2)
Owner-only steps, in order:
1. Create / sign in to the Cloudflare account and create a Pages project connected to this Git repository.
2. Build command: `npm run build` — Output directory: `dist` — Node version: 20+.
3. (Later phase) Create the D1 database and apply `db/migrations/0001_init.sql` with Wrangler, then bind it in `wrangler.toml` (replace the placeholder database_id).
4. Add secrets in the Cloudflare dashboard / GitHub Actions secrets — never in the repo.
5. Only after that: enable the manual GitHub Actions deploy workflow (`.github/workflows/deploy.yml`).

Nothing in Phase 2 deploys anything, creates a Cloudflare resource, or verifies a domain in Search Console / Bing — those need the owner's accounts.

Copyright © 2026 Devin B. Royal. All Rights Reserved.
<!-- Copyright © 2026 Devin B. Royal. All Rights Reserved. -->
