<!-- Copyright © 2026 Devin B. Royal. All Rights Reserved. -->
# WaiverDesk — Gumroad Second Sales Channel: Report (2026-10-27)

Requested by Devin ("Add Gumroad as a second sales channel"). Everything that
does not require Devin's Gumroad account is built, tested, and staged.
Nothing was deployed and no live system was changed — deliberately (below).

## Design decision (profit grounds)
Gumroad is a **storefront channel**: Gumroad hosts checkout AND delivers
the uploaded zip to the buyer natively. WaiverDesk does not duplicate
delivery; a new Ping endpoint records each Gumroad sale/refund into the
same D1 orders/entitlements tables as Stripe, so reporting stays unified
across channels. Prices match the live Stripe channel exactly ($9 packs,
$49 bundle) — no channel undercutting.

Mechanics (grounded in Gumroad's published integration pattern):
- Account-level Ping (Settings > Advanced) POSTs form-encoded sale data
  (not JSON) on every sale/refund.
- Pings carry **no HMAC signature**; the documented authenticity check
  is `seller_id` equality with the seller's own Gumroad seller id.
- Gumroad retries non-200 responses (hourly, up to ~3 hours), so
  duplicates and unmapped products must ack 200, with problems surfaced
  as ops alerts instead.

## Built
- `docs/GUMROAD_LISTINGS.md` — copy-paste listing kit: all 12 products
  (11 state Starter Packs $9 + Multi-State Bundle $49) with exact titles,
  permalink suggestions, ready descriptions (not-legal-advice disclaimer
  included), the exact zip file + byte size + SHA-256 prefix to upload,
  and the owner step list.
- `db/migrations/0008_gumroad_channel.sql` — adds nullable
  `products.gumroad_product_id` / `products.gumroad_url` (+ index).
  NULL = not sold on Gumroad. Stripe columns/rows untouched.
- `functions/_lib/gumroad-catalog.js` — Gumroad product_id → D1 slug map.
  Ships EMPTY by design: no sale can be mis-attributed before setup.
- `functions/api/gumroad-ping.js` — POST /api/gumroad-ping:
  - 503 and zero DB use while `GUMROAD_SELLER_ID` is unset (inert).
  - 401 + no writes on seller_id mismatch.
  - Sale → customer/order (provider='gumroad', idempotency key sale_id) +
    entitlement (no download token — Gumroad delivers the file).
  - Duplicate delivery acks 200 via the UNIQUE provider_event_id.
  - `refunded=true` → order refunded + entitlements revoked.
  - `test=true` → ops alert only, no order.
  - Unmapped product → 200 + ops alert, no order.
- `src/lib/gumroad.ts` + wiring — state pages render an "…on Gumroad"
  buy button, and the catalog renders an "Also available on Gumroad"
  section, ONLY for slugs with a real URL in `GUMROAD_URLS` (currently
  empty → renders nothing).

## Verified (local, this session)
- Gumroad tests `tests/test_gumroad_ping.mjs`: 7/7 PASS (inert 503,
  seller rejection with no writes, sale recording, duplicate 200 ack,
  test-ping alert-only, refund revocation, unmapped alert).
- Stripe regression: `tests/test_functions.mjs` ALL PASS.
- Migration chain 0001 + seed + 0002–0008 on fresh SQLite: PASS —
  11 published states, 12 active products, gumroad columns present,
  0 gumroad URLs (correct).
- Site: `npm run build` 29 pages PASS, `astro check` 0 errors/hints.
  Built HTML contains **0** gumroad.com links and **0** "Also available
  on Gumroad" sections (buttons appear only when a real URL exists),
  and still exactly **12** unique live Stripe checkout links.

## NOT deployed — on purpose
Deploying now would ship an endpoint that returns 503 and a site with
zero visible change, while touching the production Pages project that
carries the working Stripe webhook. The profitable sequence is ONE
deploy at activation time, bundled with its data. Remaining activation
steps, in order:
1. **Devin (owner-only):** create the Gumroad account, complete Gumroad
   payout + tax/KYC setup, create the 12 products from the listing kit
   (upload the named zips), set the Ping URL in Gumroad Settings >
   Advanced to `https://waiver-desk.quotiesai.com/api/gumroad-ping`.
2. **Devin sends Muse:** per product, the Gumroad product URL +
   product_id, and his Gumroad seller_id.
3. **Muse (same pass):** fill `gumroad-catalog.js` + `src/lib/gumroad.ts`
   + migration 0008's values, apply 0008 to live D1, set the
   `GUMROAD_SELLER_ID` Pages env var, deploy once, verify the live
   endpoint answers a configured ping and Gumroad buttons render.

## Open / unchanged items
- Gumroad seller fees were NOT quoted or verified here; Devin sees the
  current fee schedule at signup (check Gumroad's site).
- Stripe remains the live, primary channel; the end-to-end live Stripe
  purchase test is still pending the Stripe Link connection (separate
  blocker, unchanged by this work).
- Files are staged in git; no commit (no git author identity configured;
  none invented).

Copyright © 2026 Devin B. Royal. All Rights Reserved.
<!-- Copyright © 2026 Devin B. Royal. All Rights Reserved. -->
