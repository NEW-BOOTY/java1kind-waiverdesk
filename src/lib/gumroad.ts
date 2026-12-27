// Copyright © 2026 Devin B. Royal. All Rights Reserved.
// WaiverDesk — Gumroad channel links (second sales channel).
// Keyed by product slug. EMPTY on purpose: a Gumroad buy button is
// rendered only for a slug present here, and entries are added only
// with real product URLs Devin returns after creating the Gumroad
// products (see docs/GUMROAD_LISTINGS.md). Never put a placeholder
// or guessed URL here — a rendered button must check out for real.
export const GUMROAD_URLS: Record<string, string> = {
  // 'texas-starter-pack': 'https://<store>.gumroad.com/l/waiverdesk-texas-starter-pack',
};

export function gumroadUrlFor(slug: string): string | undefined {
  return GUMROAD_URLS[slug];
}
// Copyright © 2026 Devin B. Royal. All Rights Reserved.
