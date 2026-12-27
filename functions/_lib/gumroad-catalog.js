// Copyright © 2026 Devin B. Royal. All Rights Reserved.
// WaiverDesk — Gumroad channel catalog for Pages Functions.
// Maps Gumroad product ids to D1 product slugs. EMPTY until Devin
// creates the Gumroad account and products (owner-only step) and the
// ids are filled in from docs/GUMROAD_LISTINGS.md. An empty map is
// deliberate: the ping endpoint records nothing for unmapped products
// (it raises an ops alert instead), so no sale can be mis-attributed
// before the channel is configured.
// Format: 'GUMROAD_PRODUCT_ID': { slug: 'texas-starter-pack' },
export const GUMROAD_PRODUCTS = {
};
// Copyright © 2026 Devin B. Royal. All Rights Reserved.
