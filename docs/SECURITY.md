<!-- Copyright © 2026 Devin B. Royal. All Rights Reserved. -->
# WaiverDesk — Security (Foundation)

- No secrets in the repo. `.env` is git-ignored; `.env.example` holds placeholders only.
- No secret keys in frontend code. The static site ships no API keys at all.
- No raw payment-card data is stored or handled — hosted checkout only (later phase).
- Fulfillment (later phase) is driven only by signature-verified payment events, with `orders.provider_event_id` UNIQUE for idempotent processing.
- Downloads (later phase) are entitlement-checked and time-limited; paid files are never placed under `public/`.
- Least privilege: CI gets build-only permissions; the deploy workflow is manual-dispatch only and requires owner-configured Cloudflare secrets.
- Admin surfaces (later phase) require authentication + role authorization and audit logging; none exist in Phase 2.

Copyright © 2026 Devin B. Royal. All Rights Reserved.
<!-- Copyright © 2026 Devin B. Royal. All Rights Reserved. -->
