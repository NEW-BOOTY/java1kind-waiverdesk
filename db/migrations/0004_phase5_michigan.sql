-- Copyright © 2026 Devin B. Royal. All Rights Reserved.
-- WaiverDesk migration 0004 — Phase 5 Michigan unlock (2026-10-27).
-- Michigan's official MCL 570.1115 page was confirmed in a live-browser
-- check, so Michigan publishes under the same gate as the Phase 4 states,
-- and its live Stripe product (see stripe-live-products.json) is recorded.
PRAGMA foreign_keys = ON;

UPDATE states
SET review_status = 'verified',
    is_published = 1,
    last_verified_at = '2026-10-27',
    updated_at = datetime('now')
WHERE slug = 'michigan';

INSERT INTO state_sources (state_id, source_url, source_kind, statutory_reference, retrieved_at, verified_at)
SELECT id, official_form_url, 'official_government', statutory_reference, '2026-10-27', '2026-10-27'
FROM states WHERE slug = 'michigan' AND official_form_url IS NOT NULL;

INSERT INTO products (slug, title, kind, price_cents, currency, external_checkout_url, is_active) VALUES
  ('michigan-starter-pack', 'WaiverDesk Michigan Contractor Starter Pack', 'one_time', 900, 'USD', 'https://buy.stripe.com/fZudRbagE0tSa9w61gdQQ0b', 1);
-- Copyright © 2026 Devin B. Royal. All Rights Reserved.
