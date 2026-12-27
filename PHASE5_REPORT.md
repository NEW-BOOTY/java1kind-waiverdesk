# WaiverDesk — Phase 5 Report (Payments, Domain, Deployment)

Copyright © 2026 Devin B. Royal. All Rights Reserved.

Date: 2026-10-27. Status: **LIVE** — one item remains (automated fulfillment).

## What Devin decided

- Payments: Stripe live (his instruction, 2026-10-27).
- Domain: instead of registering a new domain, use a subdomain of his
  existing Cloudflare domain quotiesai.com (his instruction, 2026-10-27).
  Production address: **https://waiver-desk.quotiesai.com** — $0 spend.

## Stripe (live, JAVA1KIND account acct_1URg97K5teGhzNDb)

- 12 live products, prices, and ACTIVE Payment Links: 11 state Starter
  Packs at $9 (AZ, CA, TX, FL, GA, IL, MI, NY, PA, OH, NC) and the
  Multi-State Bundle at $49 (35 files, all 11 verified states).
- Full IDs/URLs: `stripe-live-products.json`; mirrored in D1 via
  migrations 0003–0006.
- Managed Payments note: links were created with managed_payments disabled
  because the account default demanded product tax codes; sales-tax
  responsibility stays with the seller. Not changed since.
- Independent audit (2026-10-27): the live account lists exactly the 12
  WaiverDesk Payment Links, all active, matching site and database.

## Held states unlocked (same verification standard, no exceptions)

- Florida + North Carolina: official links swapped to the current
  Online Sunshine §713.20 page and the codified GS_44A-12 page.
- Michigan: official MCL 570.1115 page confirmed; published (migration 0004).
- Pennsylvania: official palegis.us unconsolidated viewer serves Act 497
  of 1963, Sec. 401 (= 49 P.S. §1401), text as amended 2009; published
  (migration 0005).
- Georgia: §44-14-366 read in full on the official LexisNexis OCGA
  publication linked from legis.ga.gov (current through the 2026 Special
  Session). Correction recorded: the 90-day deemed-payment rule is
  subsection (g)(2)(C), not (f). No stable deep link exists, so the page
  links the official code entry point with a disclosed navigation note.
  Published (migration 0006).
- All 11 starter states are published; the other 39 remain
  do-not-publish pending research.

## Deployment (Cloudflare)

- Pages project `waiverdesk` created; site deployed via wrangler
  (staging-copy route per workspace lesson). Also served at
  https://waiverdesk.pages.dev.
- Custom domain waiver-desk.quotiesai.com attached to the project;
  CNAME waiver-desk → waiverdesk.pages.dev (proxied) on the quotiesai.com
  zone.
- Production build uses SITE_URL=https://waiver-desk.quotiesai.com
  (canonicals + sitemap verified; zero placeholder domains in output).
- D1 database `waiverdesk` (9b0e631a-507a-4df2-bbe9-8184b82b6983)
  created; migrations 0001–0006 + seed applied via API and verified live:
  11 published states, 12 active products, 11 source rows — identical to
  the local SQLite chain test.
- Live verification sweep (2026-10-27): home 200 with correct title;
  sitemap 24 URLs; catalog carries exactly 12 distinct live Stripe links;
  Georgia page shows disclaimer, official-source link, and buy link;
  pricing / states / faq / privacy / terms / refunds all 200.

## Automated fulfillment — BUILT AND DEPLOYED (addendum, 2026-10-27 03:00 CET)

Devin approved ("Go do it"). Implemented as Cloudflare Pages Functions
with the same semantics as the Phase 3 Python service:

- `functions/api/stripe-webhook.js` — verifies the Stripe signature
  (HMAC-SHA256, 300s tolerance); on `checkout.session.completed` it
  idempotently writes customer + order (UNIQUE provider_event_id) +
  entitlement (SHA-256-hashed download token, 7-day expiry) to D1
  (migration 0007 added session/payment-intent columns); on
  `charge.refunded` it marks the order refunded and revokes the
  entitlement. Unmapped/failed fulfillments write ops_alerts rows.
- `functions/api/session-status.js` + `session-download.js` — the
  buyer's post-payment redirect lands on `/download/?session_id=...`;
  the page polls status and the download streams the pack from R2.
- `functions/api/download/[token].js` — token link for emailed delivery.
- R2 bucket `waiverdesk-products` holds all 12 pack zips (private; no
  public URLs). wrangler.toml carries DB + PRODUCTS bindings.
- Live Stripe webhook endpoint `we_1UUzfgK5teGhzNDb1PyQJhBG` (enabled)
  → https://waiver-desk.quotiesai.com/api/stripe-webhook; its signing
  secret is stored as the Pages secret env var STRIPE_WEBHOOK_SECRET.
- All 12 Payment Links updated (`after_completion` redirect) to
  /download/?session_id={CHECKOUT_SESSION_ID} — verified per link.
- ORPHAN ENDPOINT: the first endpoint created this session
  (`we_1UUzf6K5teGhzNDblfbuwusS`) lost its signing secret when the first
  Pages env-var PATCH failed, and the Stripe connector cannot delete or
  disable endpoints. It will fail signature checks and Stripe will
  auto-disable it; the owner can delete it in the Dashboard
  (Developers → Webhooks). No buyer impact: the managed endpoint
  fulfills every event.
- Verified so far: local integration tests of the real function code
  5/5 PASS (fulfill on valid signature, reject bad signature, reject
  stale timestamp, status ready for paid order, download blocked after
  refund); live endpoint rejects unsigned/badly-signed requests (400),
  session-status answers from live D1, download endpoint returns 425
  for unknown sessions; D1 migration 0007 applied live.
- STILL PENDING (one leg): a real Stripe-originated purchase event.
  The $9 test purchase was staged 2026-10-27 03:04 CET but the checkout
  window expired while waiting for the owner's Stripe Link connection;
  verified afterwards: Link still not connected, D1 orders = 0 — no
  charge occurred. When Link is connected, rerun: purchase → D1 order
  check → download bytes vs manifest → refund → revocation check.
  Site delivery copy flips from "delivered by email" to instant
  download in the same pass that completes this test.

## Sitemap / search engines (2026-10-27)

- Bing: submitted via IndexNow (no account needed) — key file live at
  /6143ff7ec1711a38152e43a37ac7b457.txt; 25 URLs (sitemap + 24 pages)
  accepted, HTTP 200 from bing.com/indexnow.
- robots.txt now references the absolute sitemap URL.
- Google Search Console: NOT submitted — requires the owner's Google
  account (property creation + verification). Owner step: add a Domain
  property for quotiesai.com, send Muse the TXT value, and Muse will
  place it in Cloudflare DNS and submit the sitemap.
- Privacy/terms pages remain drafts flagged for legal review.
- Git: all work staged, still no commit (no git identity configured —
  owner step).

## Owner steps that remain (only Devin can do these)

1. Git identity + first commit / GitHub remote, when wanted.
2. Legal review of the draft privacy/terms pages before driving traffic.
3. Sales-tax decision for Stripe (links run with Managed Payments off).
4. Email provider account (Phase 6) — MailerLite or Buttondown free tier.

Copyright © 2026 Devin B. Royal. All Rights Reserved.
