<!-- Copyright © 2026 Devin B. Royal. All Rights Reserved. -->
# WaiverDesk — Gumroad Listing Kit (second sales channel)

Status: PREPARED, NOT LIVE. No Gumroad account exists yet (owner-only creation).
Channel design: Gumroad is a storefront channel. Gumroad hosts checkout AND delivers the
uploaded zip to the buyer. The site's Ping endpoint (/api/gumroad-ping) records each sale
into the WaiverDesk database so revenue reporting stays unified across Stripe + Gumroad.
Prices match the live Stripe channel exactly — no channel price undercutting.

## Owner steps (only Devin can do these)
1. Create the Gumroad account (gumroad.com) and complete its payout + tax/KYC setup in Gumroad Settings. Muse cannot enter tax/payout details.
2. For each product below: create a product, set the name, price and permalink exactly as listed, write the description, and upload the zip file named (files are in products/output/ in this repo).
3. In Gumroad Settings > Advanced, set the Ping URL to: https://waiver-desk.quotiesai.com/api/gumroad-ping
4. Send Muse back, per product: the product URL (https://<you>.gumroad.com/l/<permalink>) and the Gumroad product_id, plus your Gumroad seller_id (visible in your Gumroad settings/API user record). Muse then fills functions/_lib/gumroad-catalog.js, src/lib/gumroad.ts, applies migration 0008 to live D1, sets the GUMROAD_SELLER_ID Pages secret, deploys once, and test-pings the endpoint.
5. Check Gumroad's current seller fees on Gumroad's site at signup — fees are Gumroad's, are not quoted here, and were not verified in this pass.

## Products (12)
### Texas Contractor Starter Pack — $9
- Permalink suggestion: waiverdesk-texas-starter-pack
- Upload file: products/output/WaiverDesk-Texas-Starter-Pack-v1.0.zip (296080 bytes, SHA-256 8247c7e6b617a901…)
- Description: Editable contractor paperwork pack: invoice and estimate (DOCX+PDF), change order request + approval, document / completion / waiver-request checklists, a 6-sheet trackers workbook (lien waiver tracker, payments, milestones, expenses, materials, subcontractor payments), and an Official Form Reference Guide for this state's lien waiver rules with the official state source. WaiverDesk is not a law firm and this is not legal advice; where the state prescribes a statutory waiver form, the pack links to the official form and does not substitute one. Instant download after purchase.

### Arizona Contractor Starter Pack — $9
- Permalink suggestion: waiverdesk-arizona-starter-pack
- Upload file: products/output/WaiverDesk-Arizona-Starter-Pack-v1.0.zip (296642 bytes, SHA-256 3c3738f6429de57a…)
- Description: Editable contractor paperwork pack: invoice and estimate (DOCX+PDF), change order request + approval, document / completion / waiver-request checklists, a 6-sheet trackers workbook (lien waiver tracker, payments, milestones, expenses, materials, subcontractor payments), and an Official Form Reference Guide for this state's lien waiver rules with the official state source. WaiverDesk is not a law firm and this is not legal advice; where the state prescribes a statutory waiver form, the pack links to the official form and does not substitute one. Instant download after purchase.

### California Contractor Starter Pack — $9
- Permalink suggestion: waiverdesk-california-starter-pack
- Upload file: products/output/WaiverDesk-California-Starter-Pack-v1.0.zip (296280 bytes, SHA-256 3dcf857ba8a37485…)
- Description: Editable contractor paperwork pack: invoice and estimate (DOCX+PDF), change order request + approval, document / completion / waiver-request checklists, a 6-sheet trackers workbook (lien waiver tracker, payments, milestones, expenses, materials, subcontractor payments), and an Official Form Reference Guide for this state's lien waiver rules with the official state source. WaiverDesk is not a law firm and this is not legal advice; where the state prescribes a statutory waiver form, the pack links to the official form and does not substitute one. Instant download after purchase.

### Florida Contractor Starter Pack — $9
- Permalink suggestion: waiverdesk-florida-starter-pack
- Upload file: products/output/WaiverDesk-Florida-Starter-Pack-v1.0.zip (296245 bytes, SHA-256 ed3caa3a4aeac558…)
- Description: Editable contractor paperwork pack: invoice and estimate (DOCX+PDF), change order request + approval, document / completion / waiver-request checklists, a 6-sheet trackers workbook (lien waiver tracker, payments, milestones, expenses, materials, subcontractor payments), and an Official Form Reference Guide for this state's lien waiver rules with the official state source. WaiverDesk is not a law firm and this is not legal advice; where the state prescribes a statutory waiver form, the pack links to the official form and does not substitute one. Instant download after purchase.

### Illinois Contractor Starter Pack — $9
- Permalink suggestion: waiverdesk-illinois-starter-pack
- Upload file: products/output/WaiverDesk-Illinois-Starter-Pack-v1.0.zip (296210 bytes, SHA-256 1d0ef4359a6a3e6c…)
- Description: Editable contractor paperwork pack: invoice and estimate (DOCX+PDF), change order request + approval, document / completion / waiver-request checklists, a 6-sheet trackers workbook (lien waiver tracker, payments, milestones, expenses, materials, subcontractor payments), and an Official Form Reference Guide for this state's lien waiver rules with the official state source. WaiverDesk is not a law firm and this is not legal advice; where the state prescribes a statutory waiver form, the pack links to the official form and does not substitute one. Instant download after purchase.

### New York Contractor Starter Pack — $9
- Permalink suggestion: waiverdesk-new-york-starter-pack
- Upload file: products/output/WaiverDesk-NewYork-Starter-Pack-v1.0.zip (296104 bytes, SHA-256 1f4dc6015c2f5e72…)
- Description: Editable contractor paperwork pack: invoice and estimate (DOCX+PDF), change order request + approval, document / completion / waiver-request checklists, a 6-sheet trackers workbook (lien waiver tracker, payments, milestones, expenses, materials, subcontractor payments), and an Official Form Reference Guide for this state's lien waiver rules with the official state source. WaiverDesk is not a law firm and this is not legal advice; where the state prescribes a statutory waiver form, the pack links to the official form and does not substitute one. Instant download after purchase.

### Ohio Contractor Starter Pack — $9
- Permalink suggestion: waiverdesk-ohio-starter-pack
- Upload file: products/output/WaiverDesk-Ohio-Starter-Pack-v1.0.zip (295833 bytes, SHA-256 6660c3bcec0dc40a…)
- Description: Editable contractor paperwork pack: invoice and estimate (DOCX+PDF), change order request + approval, document / completion / waiver-request checklists, a 6-sheet trackers workbook (lien waiver tracker, payments, milestones, expenses, materials, subcontractor payments), and an Official Form Reference Guide for this state's lien waiver rules with the official state source. WaiverDesk is not a law firm and this is not legal advice; where the state prescribes a statutory waiver form, the pack links to the official form and does not substitute one. Instant download after purchase.

### North Carolina Contractor Starter Pack — $9
- Permalink suggestion: waiverdesk-north-carolina-starter-pack
- Upload file: products/output/WaiverDesk-NorthCarolina-Starter-Pack-v1.0.zip (296455 bytes, SHA-256 b4d6181f85e1fd53…)
- Description: Editable contractor paperwork pack: invoice and estimate (DOCX+PDF), change order request + approval, document / completion / waiver-request checklists, a 6-sheet trackers workbook (lien waiver tracker, payments, milestones, expenses, materials, subcontractor payments), and an Official Form Reference Guide for this state's lien waiver rules with the official state source. WaiverDesk is not a law firm and this is not legal advice; where the state prescribes a statutory waiver form, the pack links to the official form and does not substitute one. Instant download after purchase.

### Michigan Contractor Starter Pack — $9
- Permalink suggestion: waiverdesk-michigan-starter-pack
- Upload file: products/output/WaiverDesk-Michigan-Starter-Pack-v1.0.zip (296128 bytes, SHA-256 908739769a556ff7…)
- Description: Editable contractor paperwork pack: invoice and estimate (DOCX+PDF), change order request + approval, document / completion / waiver-request checklists, a 6-sheet trackers workbook (lien waiver tracker, payments, milestones, expenses, materials, subcontractor payments), and an Official Form Reference Guide for this state's lien waiver rules with the official state source. WaiverDesk is not a law firm and this is not legal advice; where the state prescribes a statutory waiver form, the pack links to the official form and does not substitute one. Instant download after purchase.

### Pennsylvania Contractor Starter Pack — $9
- Permalink suggestion: waiverdesk-pennsylvania-starter-pack
- Upload file: products/output/WaiverDesk-Pennsylvania-Starter-Pack-v1.0.zip (296599 bytes, SHA-256 4d0997b41b3c645f…)
- Description: Editable contractor paperwork pack: invoice and estimate (DOCX+PDF), change order request + approval, document / completion / waiver-request checklists, a 6-sheet trackers workbook (lien waiver tracker, payments, milestones, expenses, materials, subcontractor payments), and an Official Form Reference Guide for this state's lien waiver rules with the official state source. WaiverDesk is not a law firm and this is not legal advice; where the state prescribes a statutory waiver form, the pack links to the official form and does not substitute one. Instant download after purchase.

### Georgia Contractor Starter Pack — $9
- Permalink suggestion: waiverdesk-georgia-starter-pack
- Upload file: products/output/WaiverDesk-Georgia-Starter-Pack-v1.0.zip (296518 bytes, SHA-256 979f1099b4057b66…)
- Description: Editable contractor paperwork pack: invoice and estimate (DOCX+PDF), change order request + approval, document / completion / waiver-request checklists, a 6-sheet trackers workbook (lien waiver tracker, payments, milestones, expenses, materials, subcontractor payments), and an Official Form Reference Guide for this state's lien waiver rules with the official state source. WaiverDesk is not a law firm and this is not legal advice; where the state prescribes a statutory waiver form, the pack links to the official form and does not substitute one. Instant download after purchase.

### Multi-State Bundle (11 Verified States) — $49
- Permalink suggestion: waiverdesk-multi-state-bundle
- Upload file: products/output/WaiverDesk-Multi-State-Bundle-v1.1.zip (669958 bytes, SHA-256 e95b0e281fddd8b8…)
- Description: Generic contractor templates (all states) plus Official Form Reference Guides for all 11 verified states (AZ, CA, TX, FL, NY, PA, IL, OH, GA, NC, MI). Same contents and disclaimer as the per-state packs.

Copyright © 2026 Devin B. Royal. All Rights Reserved.
<!-- Copyright © 2026 Devin B. Royal. All Rights Reserved. -->
