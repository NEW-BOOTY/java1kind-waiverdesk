// Copyright © 2026 Devin B. Royal. All Rights Reserved.
// WaiverDesk — Gumroad Ping endpoint (Pages Function).
// POST /api/gumroad-ping
//
// Gumroad's account-level Ping (Settings > Advanced) POSTs
// application/x-www-form-urlencoded sale data to this URL on every
// sale and refund. Gumroad provides NO HMAC signature for pings; the
// documented verification is that the payload's seller_id must equal
// the seller's own Gumroad seller id. This endpoint therefore:
//   - refuses to run at all until env.GUMROAD_SELLER_ID is set (503),
//   - rejects any payload whose seller_id does not match (401, no
//     database writes),
//   - keys idempotency on sale_id via orders.provider_event_id UNIQUE
//     (Gumroad retries non-200 responses, so duplicates must ack 200),
//   - records the order + entitlement in D1 for unified cross-channel
//     reporting. DELIVERY of the file itself is by Gumroad (it hosts
//     the uploaded zip); this endpoint never serves downloads, and no
//     download token is minted for Gumroad orders.
// Test sales (Gumroad sends test=true) are recorded as ops alerts
// only — no order, no entitlement.
import { GUMROAD_PRODUCTS } from '../_lib/gumroad-catalog.js';

function text(body, status = 200) {
  return new Response(body, { status, headers: { 'Content-Type': 'text/plain' } });
}

async function alert(db, detail) {
  try {
    await db.prepare('INSERT INTO ops_alerts (kind, detail) VALUES (?, ?)')
      .bind('gumroad_ping', String(detail).slice(0, 500)).run();
  } catch (_) { /* alerting must never break the ping ack */ }
}

async function recordSale(db, p) {
  const item = GUMROAD_PRODUCTS[p.get('product_id')];
  const email = p.get('email');
  const saleId = p.get('sale_id');
  if (!item) { await alert(db, `unmapped gumroad product_id ${p.get('product_id')} sale ${saleId}`); return; }
  if (!email || !saleId) { await alert(db, `gumroad sale missing email/sale_id (sale ${saleId})`); return; }
  const product = await db.prepare('SELECT id FROM products WHERE slug = ?').bind(item.slug).first();
  if (!product) { await alert(db, `product slug not in D1: ${item.slug}`); return; }

  await db.prepare('INSERT OR IGNORE INTO customers (email) VALUES (?)').bind(email).run();
  const customer = await db.prepare('SELECT id FROM customers WHERE email = ?').bind(email).first();

  const amount = Number.parseInt(p.get('price') || '0', 10) || 0; // Gumroad price is in cents
  const currency = (p.get('currency') || 'USD').toUpperCase();
  await db.prepare(
    `INSERT INTO orders (customer_id, product_id, provider, provider_event_id, amount_cents, currency, status)
     VALUES (?, ?, 'gumroad', ?, ?, ?, 'paid')`,
  ).bind(customer.id, product.id, saleId, amount, currency).run();

  const order = await db.prepare('SELECT id FROM orders WHERE provider_event_id = ?').bind(saleId).first();
  await db.prepare(
    'INSERT INTO entitlements (customer_id, product_id, source_order_id) VALUES (?, ?, ?)',
  ).bind(customer.id, product.id, order.id).run();
}

async function recordRefund(db, p) {
  const saleId = p.get('sale_id');
  const order = await db.prepare(
    "SELECT id FROM orders WHERE provider = 'gumroad' AND provider_event_id = ?",
  ).bind(saleId).first();
  if (!order) { await alert(db, `gumroad refund for unknown sale ${saleId}`); return; }
  await db.prepare("UPDATE orders SET status = 'refunded' WHERE id = ?").bind(order.id).run();
  await db.prepare("UPDATE entitlements SET revoked_at = datetime('now') WHERE source_order_id = ? AND revoked_at IS NULL")
    .bind(order.id).run();
}

export async function onRequestPost(context) {
  const { request, env } = context;
  // Inert until the channel is configured with Devin's seller id.
  if (!env.GUMROAD_SELLER_ID) return text('gumroad channel not configured', 503);

  let params;
  try {
    params = await request.formData();
  } catch (_) {
    return text('expected form-encoded ping', 400);
  }
  // The only authenticity check Gumroad offers for pings: seller_id.
  if (params.get('seller_id') !== env.GUMROAD_SELLER_ID) {
    return text('seller_id mismatch', 401);
  }

  try {
    if (params.get('test') === 'true') {
      await alert(env.DB, `gumroad TEST ping: product ${params.get('product_id')} sale ${params.get('sale_id')}`);
    } else if (params.get('refunded') === 'true') {
      await recordRefund(env.DB, params);
    } else {
      await recordSale(env.DB, params);
    }
  } catch (err) {
    // orders.provider_event_id is UNIQUE: a retried ping lands here.
    if (String(err && err.message || err).includes('UNIQUE')) {
      return text('ok (duplicate)');
    }
    await alert(env.DB, `gumroad ping failed: ${String(err).slice(0, 300)}`);
    return text('error', 500);
  }
  return text('ok');
}
// Copyright © 2026 Devin B. Royal. All Rights Reserved.
