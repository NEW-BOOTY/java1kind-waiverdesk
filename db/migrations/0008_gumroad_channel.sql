-- Copyright © 2026 Devin B. Royal. All Rights Reserved.
-- WaiverDesk migration 0008 — Gumroad second sales channel (2026-10-27).
-- Adds the Gumroad product mapping columns to products. Values stay NULL
-- until Devin creates the Gumroad account + products (owner-only) and
-- returns the product ids/URLs; NULL means "not sold on Gumroad", and
-- the site renders no Gumroad button for a product whose gumroad_url
-- is NULL. Stripe columns and rows are untouched.
PRAGMA foreign_keys = ON;

ALTER TABLE products ADD COLUMN gumroad_product_id TEXT;
ALTER TABLE products ADD COLUMN gumroad_url TEXT;
CREATE INDEX idx_products_gumroad_id ON products(gumroad_product_id);
-- Copyright © 2026 Devin B. Royal. All Rights Reserved.
