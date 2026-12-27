// Copyright © 2026 Devin B. Royal. All Rights Reserved.
// WaiverDesk — shared fulfillment catalog for Pages Functions.
// Maps Stripe Payment Link ids (live) to D1 product slugs and R2 object
// keys. Source of truth for ids: stripe-live-products.json (repo root).
export const PAYMENT_LINKS = {
  plink_1UdhdFRaGs0uOYmYAUrYRB54: { slug: 'texas-starter-pack', key: 'WaiverDesk-Texas-Starter-Pack-v1.0.zip' },
  plink_1UlY4VRaGs0uOYmYQceQfmgP: { slug: 'texas-starter-pack', key: 'WaiverDesk-Texas-Starter-Pack-v1.0.zip' },
  plink_1UdhdIRaGs0uOYmYARevLXUB: { slug: 'arizona-starter-pack', key: 'WaiverDesk-Arizona-Starter-Pack-v1.0.zip' },
  plink_1UlY4URaGs0uOYmYfEmSoplV: { slug: 'arizona-starter-pack', key: 'WaiverDesk-Arizona-Starter-Pack-v1.0.zip' },
  plink_1UdhdKRaGs0uOYmYIIw2z0Y7: { slug: 'california-starter-pack', key: 'WaiverDesk-California-Starter-Pack-v1.0.zip' },
  plink_1UlY4SRaGs0uOYmYHWgv7IlB: { slug: 'california-starter-pack', key: 'WaiverDesk-California-Starter-Pack-v1.0.zip' },
  plink_1UdhdNRaGs0uOYmYwca0cNdG: { slug: 'florida-starter-pack', key: 'WaiverDesk-Florida-Starter-Pack-v1.0.zip' },
  plink_1UlY4QRaGs0uOYmY8u71XXs0: { slug: 'florida-starter-pack', key: 'WaiverDesk-Florida-Starter-Pack-v1.0.zip' },
  plink_1UdhdPRaGs0uOYmY3OIDO6Q6: { slug: 'illinois-starter-pack', key: 'WaiverDesk-Illinois-Starter-Pack-v1.0.zip' },
  plink_1UlY4PRaGs0uOYmYuRiGRkX8: { slug: 'illinois-starter-pack', key: 'WaiverDesk-Illinois-Starter-Pack-v1.0.zip' },
  plink_1UdhdURaGs0uOYmYwgnf1bn6: { slug: 'new-york-starter-pack', key: 'WaiverDesk-NewYork-Starter-Pack-v1.0.zip' },
  plink_1UlY4LRaGs0uOYmYKL6m6WXo: { slug: 'new-york-starter-pack', key: 'WaiverDesk-NewYork-Starter-Pack-v1.0.zip' },
  plink_1UdhdYRaGs0uOYmYuaVYjmJ9: { slug: 'ohio-starter-pack', key: 'WaiverDesk-Ohio-Starter-Pack-v1.0.zip' },
  plink_1UlY4IRaGs0uOYmYCZjJimtP: { slug: 'ohio-starter-pack', key: 'WaiverDesk-Ohio-Starter-Pack-v1.0.zip' },
  plink_1UdhdWRaGs0uOYmYOJyMZ8Vl: { slug: 'north-carolina-starter-pack', key: 'WaiverDesk-NorthCarolina-Starter-Pack-v1.0.zip' },
  plink_1UlY4KRaGs0uOYmY1Xker6Wp: { slug: 'north-carolina-starter-pack', key: 'WaiverDesk-NorthCarolina-Starter-Pack-v1.0.zip' },
  plink_1UdhdfRaGs0uOYmY1IPeriuG: { slug: 'multi-state-bundle', key: 'WaiverDesk-Multi-State-Bundle-v1.1.zip' },
  plink_1UlY4DRaGs0uOYmY0wCWNGNk: { slug: 'multi-state-bundle', key: 'WaiverDesk-Multi-State-Bundle-v1.1.zip' },
  plink_1UdhdRRaGs0uOYmYQ6Dbn7KQ: { slug: 'michigan-starter-pack', key: 'WaiverDesk-Michigan-Starter-Pack-v1.0.zip' },
  plink_1UlY4NRaGs0uOYmYsIoE959U: { slug: 'michigan-starter-pack', key: 'WaiverDesk-Michigan-Starter-Pack-v1.0.zip' },
  plink_1UdhdbRaGs0uOYmY2aLlzmaL: { slug: 'pennsylvania-starter-pack', key: 'WaiverDesk-Pennsylvania-Starter-Pack-v1.0.zip' },
  plink_1UlY4HRaGs0uOYmYujsYTxJi: { slug: 'pennsylvania-starter-pack', key: 'WaiverDesk-Pennsylvania-Starter-Pack-v1.0.zip' },
  plink_1UdhddRaGs0uOYmYXDaPb5Js: { slug: 'georgia-starter-pack', key: 'WaiverDesk-Georgia-Starter-Pack-v1.0.zip' },
  plink_1UlY4FRaGs0uOYmYBMiPzWlM: { slug: 'georgia-starter-pack', key: 'WaiverDesk-Georgia-Starter-Pack-v1.0.zip' },
  plink_1Ur8gQRaGs0uOYmYx7mwqQlY: { slug: 'arizona-starter-pack', key: 'WaiverDesk-Arizona-Starter-Pack-v1.0.zip' },
  plink_1Ur8gSRaGs0uOYmYJ5rhGFxv: { slug: 'california-starter-pack', key: 'WaiverDesk-California-Starter-Pack-v1.0.zip' },
  plink_1Ur8gURaGs0uOYmYAdToeG4o: { slug: 'florida-starter-pack', key: 'WaiverDesk-Florida-Starter-Pack-v1.0.zip' },
  plink_1Ur8gVRaGs0uOYmYmgb7ojbm: { slug: 'georgia-starter-pack', key: 'WaiverDesk-Georgia-Starter-Pack-v1.0.zip' },
  plink_1Ur8gWRaGs0uOYmYYt68J2sC: { slug: 'illinois-starter-pack', key: 'WaiverDesk-Illinois-Starter-Pack-v1.0.zip' },
  plink_1Ur8gYRaGs0uOYmYuI0xoKga: { slug: 'michigan-starter-pack', key: 'WaiverDesk-Michigan-Starter-Pack-v1.0.zip' },
  plink_1Ur8gaRaGs0uOYmYR4K7KWBt: { slug: 'multi-state-bundle', key: 'WaiverDesk-Multi-State-Bundle-v1.1.zip' },
  plink_1Ur8gbRaGs0uOYmY2dBqQ5vq: { slug: 'new-york-starter-pack', key: 'WaiverDesk-NewYork-Starter-Pack-v1.0.zip' },
  plink_1Ur8gdRaGs0uOYmYA9QJy4lf: { slug: 'north-carolina-starter-pack', key: 'WaiverDesk-NorthCarolina-Starter-Pack-v1.0.zip' },
  plink_1Ur8geRaGs0uOYmYgqXHlcTF: { slug: 'ohio-starter-pack', key: 'WaiverDesk-Ohio-Starter-Pack-v1.0.zip' },
  plink_1Ur8ggRaGs0uOYmYaCteD4PY: { slug: 'pennsylvania-starter-pack', key: 'WaiverDesk-Pennsylvania-Starter-Pack-v1.0.zip' },
  plink_1Ur8giRaGs0uOYmYg78A8xt6: { slug: 'texas-starter-pack', key: 'WaiverDesk-Texas-Starter-Pack-v1.0.zip' },
};

export const KEY_BY_SLUG = Object.fromEntries(
  Object.values(PAYMENT_LINKS).map((v) => [v.slug, v.key]),
);

export async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function randomTokenHex(bytes = 32) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return [...buf].map((b) => b.toString(16).padStart(2, '0')).join('');
}
// Copyright © 2026 Devin B. Royal. All Rights Reserved.
