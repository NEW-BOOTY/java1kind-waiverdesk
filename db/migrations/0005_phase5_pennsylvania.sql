-- Copyright © 2026 Devin B. Royal. All Rights Reserved.
-- WaiverDesk migration 0005 — Phase 5 Pennsylvania unlock (2026-10-27).
-- The official palegis.us unconsolidated-statute page for the Mechanics'
-- Lien Law of 1963, Act 497, Sec. 401 (= 49 P.S. 1401) was confirmed in a
-- live-browser check, so Pennsylvania publishes under the publish gate,
-- and its live Stripe product is recorded.
PRAGMA foreign_keys = ON;

UPDATE states
SET review_status = 'verified',
    is_published = 1,
    last_verified_at = '2026-10-27',
    updated_at = datetime('now')
WHERE slug = 'pennsylvania';

INSERT INTO state_sources (state_id, source_url, source_kind, statutory_reference, retrieved_at, verified_at)
SELECT id, official_form_url, 'official_government', statutory_reference, '2026-10-27', '2026-10-27'
FROM states WHERE slug = 'pennsylvania' AND official_form_url IS NOT NULL;

INSERT INTO products (slug, title, kind, price_cents, currency, external_checkout_url, is_active) VALUES
  ('pennsylvania-starter-pack', 'WaiverDesk Pennsylvania Contractor Starter Pack', 'one_time', 900, 'USD', 'https://buy.stripe.com/9B6bJ3fAY5Oc95s9dsdQQ0f', 1);
-- Copyright © 2026 Devin B. Royal. All Rights Reserved.
