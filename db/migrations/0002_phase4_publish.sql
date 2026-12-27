-- Copyright © 2026 Devin B. Royal. All Rights Reserved.
-- WaiverDesk migration 0002 — Phase 4 initial state release (2026-10-27).
-- Publishes exactly the states whose official sources were re-opened and
-- re-verified in Phase 4 (see PHASE4_VERIFICATION.md). Georgia, Michigan and
-- Pennsylvania remain pending: no stable direct official URL confirmed.
-- The states table CHECK constraint (is_published = 0 OR review_status =
-- 'verified') is satisfied by setting both in the same statement.
PRAGMA foreign_keys = ON;

UPDATE states
SET review_status = 'verified',
    is_published = 1,
    last_verified_at = '2026-10-27',
    updated_at = datetime('now')
WHERE slug IN ('arizona','california','texas','florida','illinois','new-york','ohio','north-carolina');

-- Record the Phase 4 verification as source rows for the published states.
INSERT INTO state_sources (state_id, source_url, source_kind, statutory_reference, retrieved_at, verified_at)
SELECT id, official_form_url, 'official_government', statutory_reference, '2026-10-27', '2026-10-27'
FROM states
WHERE slug IN ('arizona','california','texas','florida','illinois','new-york','ohio','north-carolina')
  AND official_form_url IS NOT NULL;
-- Copyright © 2026 Devin B. Royal. All Rights Reserved.
