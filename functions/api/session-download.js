// Copyright © 2026 Devin B. Royal. All Rights Reserved.
// WaiverDesk — post-checkout download. The Checkout session id is the
// capability: Stripe shows it only to the buyer on the redirect back.
// GET /api/session-download?session_id=cs_...
import { KEY_BY_SLUG } from '../_lib/catalog.js';
import { lookup, readiness } from './session-status.js';

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

export async function streamPack(env, row) {
  const key = KEY_BY_SLUG[row.slug];
  if (!key) return json({ error: 'pack file not mapped' }, 500);
  const object = await env.PRODUCTS.get(key);
  if (!object) return json({ error: 'pack file missing from storage' }, 500);
  return new Response(object.body, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${key}"`,
      'Cache-Control': 'no-store',
    },
  });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const sessionId = url.searchParams.get('session_id') || '';
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return json({ error: 'bad session id' }, 400);
  const row = await lookup(env.DB, sessionId);
  const state = readiness(row);
  if (!state.ready) {
    const status = state.reason === 'not_found' || state.reason === 'pending' ? 425 : 410;
    return json({ error: `download not available: ${state.reason}` }, status);
  }
  await env.DB.prepare(
    `UPDATE entitlements SET download_count = download_count + 1
     WHERE source_order_id = (SELECT id FROM orders WHERE provider_session_id = ?)`,
  ).bind(sessionId).run();
  return streamPack(env, row);
}
// Copyright © 2026 Devin B. Royal. All Rights Reserved.
