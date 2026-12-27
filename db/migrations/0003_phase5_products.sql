-- Copyright © 2026 Devin B. Royal. All Rights Reserved.
-- WaiverDesk migration 0003 — Phase 5 live Stripe products (2026-10-27).
-- Live products/prices/Payment Links were created in the JAVA1KIND Stripe
-- account (acct_1URg97K5teGhzNDb, livemode) for the 8 verified states plus
-- the Multi-State Bundle. IDs and URLs are also recorded in
-- stripe-live-products.json. Managed Payments is disabled on these links
-- (the seller remains responsible for sales tax). Delivery at launch is by
-- email after payment; automated webhook fulfillment is Phase 5/6 work.
PRAGMA foreign_keys = ON;

INSERT INTO products (slug, title, kind, price_cents, currency, external_checkout_url, is_active) VALUES
  ('texas-starter-pack',          'WaiverDesk Texas Contractor Starter Pack',          'one_time', 900,  'USD', 'https://buy.stripe.com/cNi5kFcoMa4sdlI0GWdQQ06', 1),
  ('arizona-starter-pack',        'WaiverDesk Arizona Contractor Starter Pack',        'one_time', 900,  'USD', 'https://buy.stripe.com/14A7sNagE2C081o9dsdQQ07', 1),
  ('california-starter-pack',     'WaiverDesk California Contractor Starter Pack',     'one_time', 900,  'USD', 'https://buy.stripe.com/3cI28t60ofoMdlI2P4dQQ08', 1),
  ('florida-starter-pack',        'WaiverDesk Florida Contractor Starter Pack',        'one_time', 900,  'USD', 'https://buy.stripe.com/14A3cx3Sg1xW5TgfBQdQQ09', 1),
  ('illinois-starter-pack',       'WaiverDesk Illinois Contractor Starter Pack',       'one_time', 900,  'USD', 'https://buy.stripe.com/9B600l9cA6SgftQ61gdQQ0a', 1),
  ('new-york-starter-pack',       'WaiverDesk New York Contractor Starter Pack',       'one_time', 900,  'USD', 'https://buy.stripe.com/14AbJ388w0tS5Tg0GWdQQ0c', 1),
  ('ohio-starter-pack',           'WaiverDesk Ohio Contractor Starter Pack',           'one_time', 900,  'USD', 'https://buy.stripe.com/00w7sN74sb8w4Pc9dsdQQ0e', 1),
  ('north-carolina-starter-pack', 'WaiverDesk North Carolina Contractor Starter Pack', 'one_time', 900,  'USD', 'https://buy.stripe.com/aFaeVfcoMccAchEdtIdQQ0d', 1),
  ('multi-state-bundle',          'WaiverDesk Multi-State Bundle (8 Verified States)', 'one_time', 4900, 'USD', 'https://buy.stripe.com/9B6cN7fAY90o95s2P4dQQ0h', 1);
-- Copyright © 2026 Devin B. Royal. All Rights Reserved.
