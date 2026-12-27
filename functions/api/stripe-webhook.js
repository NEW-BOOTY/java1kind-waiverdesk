// Copyright © 2026 Devin B. Royal. All Rights Reserved.
// WaiverDesk — Stripe webhook (Pages Function).
// POST /api/stripe-webhook
// Verifies the Stripe signature (HMAC-SHA256, 300s tolerance), then:
//  - checkout.session.completed: idempotently records customer, order
//    (UNIQUE provider_event_id) and an entitlement with a hashed,
//    7-day download token.
//  - charge.refunded: marks the order refunded and revokes its
//    entitlements.
// Mirrors the semantics of server/waiverdesk_service.py (Phase 3).
import { PAYMENT_LINKS, sha256Hex, randomTokenHex } from '../_lib/catalog.js';

const TOLERANCE_SECONDS = 300;
const TOKEN_TTL_DAYS = 7;

async function hmacHex(secret, payload) {
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqualHex(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function verifySignature(rawBody, header, secret) {
  if (!header) return false;
  const parts = Object.fromEntries(
    header.split(',').map((kv) => kv.split('=').map((s) => s.trim())).filter((p) => p.length === 2),
  );
  const t = parts.t;
  const v1 = parts.v1;
  if (!t || !v1) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > TOLERANCE_SECONDS) return false;
  const expected = await hmacHex(secret, `${t}.${rawBody}`);
  return timingSafeEqualHex(expected, v1);
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json' },
  });
}

async function alert(db, detail) {
  try {
    await db.prepare('INSERT INTO ops_alerts (kind, detail) VALUES (?, ?)')
      .bind('fulfillment_failure', detail).run();
  } catch (_) { /* alerting must never break the webhook ack */ }
}

async function fulfill(db, event) {
  const s = event.data.object;
  const item = PAYMENT_LINKS[s.payment_link];
  const email = (s.customer_details && s.customer_details.email) || s.customer_email;
  if (!item) { await alert(db, `unmapped payment_link ${s.payment_link} session ${s.id}`); return; }
  if (!email) { await alert(db, `no buyer email on session ${s.id}`); return; }
  const product = await db.prepare('SELECT id FROM products WHERE slug = ?').bind(item.slug).first();
  if (!product) { await alert(db, `product slug not in D1: ${item.slug}`); return; }

  await db.prepare('INSERT OR IGNORE INTO customers (email) VALUES (?)').bind(email).run();
  const customer = await db.prepare('SELECT id FROM customers WHERE email = ?').bind(email).first();

  const token = randomTokenHex();
  const tokenHash = await sha256Hex(token);
  const expires = new Date(Date.now() + TOKEN_TTL_DAYS * 86400 * 1000).toISOString();

  const order = await db.prepare(
    `INSERT INTO orders (customer_id, product_id, provider, provider_event_id, amount_cents, currency, status, provider_session_id, provider_payment_intent)
     VALUES (?, ?, 'stripe', ?, ?, ?, 'paid', ?, ?) RETURNING id`,
  ).bind(customer.id, product.id, event.id, s.amount_total ?? 0, (s.currency || 'usd').toUpperCase(), s.id, s.payment_intent || null).first();

  await db.prepare(
    `INSERT INTO entitlements (customer_id, product_id, source_order_id, expires_at, download_token_hash)
     VALUES (?, ?, ?, ?, ?)`,
  ).bind(customer.id, product.id, order.id, expires, tokenHash).run();
}

async function revokeForRefund(db, event) {
  const charge = event.data.object;
  const pi = charge.payment_intent;
  if (!pi) return;
  const order = await db.prepare('SELECT id FROM orders WHERE provider_payment_intent = ?').bind(pi).first();
  if (!order) { await alert(db, `refund for unknown payment_intent ${pi}`); return; }
  await db.prepare("UPDATE orders SET status = 'refunded' WHERE id = ?").bind(order.id).run();
  await db.prepare('UPDATE entitlements SET revoked_at = datetime(\'now\') WHERE source_order_id = ? AND revoked_at IS NULL')
    .bind(order.id).run();
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env.STRIPE_WEBHOOK_SECRET) return json({ error: 'webhook secret not configured' }, 500);
  const rawBody = await request.text();
  const ok = await verifySignature(rawBody, request.headers.get('stripe-signature'), env.STRIPE_WEBHOOK_SECRET);
  if (!ok) return json({ error: 'signature verification failed' }, 400);

  let event;
  try { event = JSON.parse(rawBody); } catch (_) { return json({ error: 'invalid JSON' }, 400); }

  try {
    if (event.type === 'checkout.session.completed') {
      await fulfill(env.DB, event);
    } else if (event.type === 'charge.refunded') {
      await revokeForRefund(env.DB, event);
    }
  } catch (err) {
    // orders.provider_event_id is UNIQUE: a duplicate delivery lands here.
    if (String(err && err.message || err).includes('UNIQUE')) {
      return json({ received: true, duplicate: true });
    }
    await alert(env.DB, `webhook ${event.id} (${event.type}) failed: ${String(err).slice(0, 300)}`);
    return json({ error: 'fulfillment error' }, 500);
  }
  return json({ received: true });
}
// Copyright © 2026 Devin B. Royal. All Rights Reserved.
