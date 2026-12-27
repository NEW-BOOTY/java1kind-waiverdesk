<!-- Copyright © 2026 Devin B. Royal. All Rights Reserved. -->
# WaiverDesk — Architecture

## Principle
Static first. The public site is pre-rendered HTML with no server, no database
reads, and no secrets at request time. Dynamic systems (payments, entitlements,
admin) sit behind the static site and are only wired in later phases, after
owner authorization.

## Components
1. **Static site (Astro, `src/`)** — homepage, states directory, one page per
   *verified* state, forms directory, catalog, pricing, FAQ, legal pages.
   Generated at build time from `data/phase1-research.csv`.
2. **Research database (Cloudflare D1, `db/`)** — system of record for state
   research, source verification history, products, orders, subscriptions,
   entitlements, and operational alerts. Schema only in Phase 2; no D1
   instance is created in this phase (owner account step).
3. **Publish gate (`scripts/import_phase1.py`)** — a state is importable as
   publishable only if its CSV row has an official URL, verified requirements,
   and no open VERIFY flag. All other states import as `pending_verification`
   and are excluded from site generation and from the sitemap.
4. **Payments (later phase, owner-authorized)** — Stripe Checkout + webhooks
   (per the enterprise directive) OR Gumroad links (per the $0 phased plan).
   The foundation is processor-agnostic: `products.external_checkout_url`
   holds whichever hosted checkout link the owner creates. Fulfillment must
   be driven by a verified payment event, never by a success-page visit.
   Live mode requires explicit owner authorization — test mode only before that.
5. **Product storage (later phase)** — private bucket (Cloudflare R2 target);
   downloads are entitlement-checked, time-limited links. Nothing paid is
   ever served from `public/`.
6. **Admin / reporting (later phase)** — read-only views over D1 orders,
   subscriptions, entitlements, and source-verification alerts. Any metric
   with no data source renders an explicit "unavailable" state, never a
   fabricated number.

## Data flow
`phase1-research.csv` → `import_phase1.py` → `db/seed.sql` (D1) and, at site
build time, Astro reads the same CSV and emits pages only for verified states.

## Non-goals in Phase 2
No deployed site, no D1/R2 instances, no Stripe/Gumroad products, no email
sending, no analytics/webmaster accounts. Those are owner-account steps in
later phases.

Copyright © 2026 Devin B. Royal. All Rights Reserved.
<!-- Copyright © 2026 Devin B. Royal. All Rights Reserved. -->
