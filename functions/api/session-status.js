// Copyright © 2026 Devin B. Royal. All Rights Reserved.
// WaiverDesk — download readiness probe for the post-checkout page.
// GET /api/session-status?session_id=cs_...
import { KEY_BY_SLUG } from '../_lib/catalog.js';

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

export async function lookup(db, sessionId) {
  return db.prepare(
    `SELECT o.status AS order_status, p.slug AS slug, p.title AS title,
            e.revoked_at AS revoked_at, e.expires_at AS expires_at
     FROM orders o
     JOIN products p ON p.id = o.product_id
     JOIN entitlements e ON e.source_order_id = o.id
     WHERE o.provider_session_id = ?`,
  ).bind(sessionId).first();
}

export function readiness(row) {
  if (!row) return { ready: false, reason: 'not_found' };
  if (row.order_status === 'refunded' || row.revoked_at) return { ready: false, reason: 'refunded' };
  if (row.expires_at && new Date(row.expires_at).getTime() < Date.now()) {
    return { ready: false, reason: 'expired' };
  }
  if (row.order_status !== 'paid') return { ready: false, reason: 'pending' };
  return { ready: true, title: row.title, file: KEY_BY_SLUG[row.slug] || null };
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const sessionId = url.searchParams.get('session_id') || '';
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return json({ ready: false, reason: 'bad_session' }, 400);
  const row = await lookup(context.env.DB, sessionId);
  return json(readiness(row));
}
// Copyright © 2026 Devin B. Royal. All Rights Reserved.
