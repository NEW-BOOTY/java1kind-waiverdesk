-- Copyright © 2026 Devin B. Royal. All Rights Reserved.
-- WaiverDesk migration 0006 — Phase 5 Georgia unlock (2026-10-27).
-- O.C.G.A. 44-14-366 was read in full on the official LexisNexis public-
-- access publication of the Official Code of Georgia Annotated (the
-- "Georgia Code" link from legis.ga.gov), current through the 2026
-- Special Session: (d)/(e) forms confirmed; the 90-day affidavit rule is
-- at subsection (g)(2)(C) in the current text (correcting the Phase 1/4
-- notes that cited (f)). Georgia publishes under the gate with the
-- official code entry-point URL and an on-page navigation note.
PRAGMA foreign_keys = ON;

UPDATE states
SET review_status = 'verified',
    is_published = 1,
    last_verified_at = '2026-10-27',
    updated_at = datetime('now')
WHERE slug = 'georgia';

INSERT INTO state_sources (state_id, source_url, source_kind, statutory_reference, retrieved_at, verified_at)
SELECT id, official_form_url, 'official_government', statutory_reference, '2026-10-27', '2026-10-27'
FROM states WHERE slug = 'georgia' AND official_form_url IS NOT NULL;

INSERT INTO products (slug, title, kind, price_cents, currency, external_checkout_url, is_active) VALUES
  ('georgia-starter-pack', 'WaiverDesk Georgia Contractor Starter Pack', 'one_time', 900, 'USD', 'https://buy.stripe.com/bJe9AV74sa4s95sfBQdQQ0g', 1);
-- Copyright © 2026 Devin B. Royal. All Rights Reserved.
