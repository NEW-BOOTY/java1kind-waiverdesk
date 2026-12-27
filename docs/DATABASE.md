<!-- Copyright © 2026 Devin B. Royal. All Rights Reserved. -->
# WaiverDesk — Database (Cloudflare D1 / SQLite-compatible)

Schema: `db/migrations/0001_init.sql`. It is plain SQLite SQL, so it runs on
D1 in production and on a local SQLite file for tests.

## Tables
- `states` — one row per state; research status and the publish gate.
  `review_status` is `pending_verification` or `verified`. A CHECK constraint
  forbids `is_published = 1` unless `review_status = 'verified'`.
- `state_sources` — every official source checked for a state, with URL,
  statutory reference, retrieved/verified dates, and a content hash so a
  later re-check can detect change. Change detection is an alert for human
  review, never an automatic legal update.
- `products` — catalog: slug, kind (free / one_time / subscription), price
  in cents (a hypothesis until the owner validates it), checkout URL
  (owner-created), active flag.
- `customers` — email + external payment-customer id only. No card data, ever.
- `orders` — one row per verified payment event; `provider_event_id` is
  UNIQUE so duplicate webhooks cannot duplicate fulfillment (idempotency).
- `subscriptions` — status, period end, cancel flag, provider ids.
- `entitlements` — who may download what, granted only from a verified
  order/subscription, with expiry and revocation (refund) support.
- `ops_alerts` — source-change, fulfillment-failure, and health alerts for
  the admin review queue.

## Invariants
- No entitlement without a verified order or active subscription.
- No published state without `review_status = 'verified'`.
- No raw payment-card data in any table.

Copyright © 2026 Devin B. Royal. All Rights Reserved.
<!-- Copyright © 2026 Devin B. Royal. All Rights Reserved. -->
