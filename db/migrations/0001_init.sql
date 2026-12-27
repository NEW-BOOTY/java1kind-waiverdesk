-- Copyright © 2026 Devin B. Royal. All Rights Reserved.
-- WaiverDesk D1 schema, migration 0001. SQLite-compatible.
PRAGMA foreign_keys = ON;

CREATE TABLE states (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  official_form_url TEXT,
  statutory_reference TEXT,
  has_statutory_form INTEGER,               -- 1 yes, 0 no, NULL unknown
  key_requirements_verified TEXT,
  notes TEXT,
  verify_flags TEXT,
  research_confidence TEXT NOT NULL DEFAULT 'unverified'
    CHECK (research_confidence IN ('unverified','partial','verified')),
  review_status TEXT NOT NULL DEFAULT 'pending_verification'
    CHECK (review_status IN ('pending_verification','verified')),
  is_published INTEGER NOT NULL DEFAULT 0
    CHECK (is_published IN (0,1)),
  last_verified_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK (is_published = 0 OR review_status = 'verified')
);

CREATE TABLE state_sources (
  id INTEGER PRIMARY KEY,
  state_id INTEGER NOT NULL REFERENCES states(id),
  source_url TEXT NOT NULL,
  source_kind TEXT NOT NULL DEFAULT 'official_government',
  statutory_reference TEXT,
  retrieved_at TEXT,
  verified_at TEXT,
  content_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('free','one_time','subscription')),
  price_cents INTEGER NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  external_checkout_url TEXT,                -- owner-created hosted checkout link
  is_active INTEGER NOT NULL DEFAULT 0 CHECK (is_active IN (0,1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  provider_customer_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  provider TEXT NOT NULL,
  provider_event_id TEXT NOT NULL UNIQUE,    -- idempotency: one fulfillment per event
  amount_cents INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','paid','refunded','disputed','failed')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE subscriptions (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  provider TEXT NOT NULL,
  provider_subscription_id TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'incomplete'
    CHECK (status IN ('incomplete','active','past_due','canceled')),
  current_period_end TEXT,
  cancel_at_period_end INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE entitlements (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  source_order_id INTEGER REFERENCES orders(id),
  source_subscription_id INTEGER REFERENCES subscriptions(id),
  granted_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT,
  revoked_at TEXT
);

CREATE TABLE ops_alerts (
  id INTEGER PRIMARY KEY,
  kind TEXT NOT NULL,                        -- source_change | fulfillment_failure | health
  state_id INTEGER REFERENCES states(id),
  detail TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','reviewed','closed')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_states_published ON states(is_published, review_status);
CREATE INDEX idx_entitlements_customer ON entitlements(customer_id, product_id);
-- Copyright © 2026 Devin B. Royal. All Rights Reserved.
