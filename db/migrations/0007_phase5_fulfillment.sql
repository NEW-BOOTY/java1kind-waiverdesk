-- Copyright © 2026 Devin B. Royal. All Rights Reserved.
-- WaiverDesk migration 0007 — Phase 5 automated fulfillment (2026-10-27).
-- Adds the provider identifiers the webhook needs to link a Stripe
-- Checkout session (the buyer's post-payment redirect carries the
-- session id) and a later refund (which arrives by payment intent),
-- plus hashed download tokens on entitlements for emailed links.
PRAGMA foreign_keys = ON;

ALTER TABLE orders ADD COLUMN provider_session_id TEXT;
ALTER TABLE orders ADD COLUMN provider_payment_intent TEXT;
CREATE UNIQUE INDEX idx_orders_provider_session ON orders(provider_session_id);
CREATE INDEX idx_orders_payment_intent ON orders(provider_payment_intent);

ALTER TABLE entitlements ADD COLUMN download_token_hash TEXT;
ALTER TABLE entitlements ADD COLUMN download_count INTEGER NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX idx_entitlements_token ON entitlements(download_token_hash);
-- Copyright © 2026 Devin B. Royal. All Rights Reserved.
