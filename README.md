# WaiverDesk

Created by Devin B. Royal

Copyright © 2026 Devin B. Royal. All Rights Reserved.

## Proprietary source snapshot

This repository contains proprietary JAVA1KIND™ source code created by Devin B. Royal. Publication of this source does not grant a licence to use, copy, modify, distribute, or create derivative works, except where a separate licence file in this repository expressly grants those rights.

Repository visibility at publication: **public**.

### Included source components

- `.` — source component `waiverdesk` (84 files)

Runtime state, credentials, private keys, environment files, dependency directories, databases, logs, backups, and generated build caches were excluded from this snapshot.

---

## Project README

<!-- Copyright © 2026 Devin B. Royal. All Rights Reserved. -->
# WaiverDesk™

WaiverDesk is a static-first contractor paperwork platform: one page per U.S. state linking to the **official** state source for lien waivers, with plain-English summaries of what that official source states, a free contractor checklist, and editable Contractor Paperwork Packs.

WaiverDesk is not a law firm and does not provide legal advice. It does not draft substitute statutory waiver language for states that prescribe a form — it links to the official form.

## Status
- Phase 1 — Research: DONE. See `PHASE1_NOTES.md` and `data/phase1-research.csv` (50 states, top 10 + Arizona researched — 11 starter states, 39 flagged VERIFY / do-not-publish).
- Phase 2 — Foundation: DONE. Repo, architecture, database schema, deployment config, CI/CD. See `PHASE2_REPORT.md`.
- Phase 3+ — Not started. No site is deployed, no payments are live, no products are for sale.

## Run it (no Docker — Docker is optional and not required)
```bash
./start.sh          # installs dependencies, then runs the dev server
# or, after install:
npm run build       # static build to dist/
npm run preview     # preview the built site locally
```

## Stack
- Astro + TypeScript, static output (Cloudflare Pages target)
- Cloudflare D1 schema in `db/` (research / entitlements data — the public site itself is static)
- Payments, email, and hosting accounts are owner-only setup steps. See `docs/DEPLOYMENT.md`.

## Publish gate (hard rule)
A state page may only be generated for a state whose research row is `review_status = verified` with no open VERIFY flag. The generator in `scripts/` enforces this. Unverified states are never published.

## Layout
- `src/` — Astro site
- `data/phase1-research.csv` — source of truth for state research
- `db/migrations/` — D1 schema
- `docs/` — ARCHITECTURE.md, DATABASE.md, DEPLOYMENT.md, SECURITY.md
- `scripts/import_phase1.py` — CSV → SQL seed + publish-gate check

Copyright © 2026 Devin B. Royal. All Rights Reserved.
<!-- Copyright © 2026 Devin B. Royal. All Rights Reserved. -->

---

Created by Devin B. Royal

Copyright © 2026 Devin B. Royal. All Rights Reserved.
