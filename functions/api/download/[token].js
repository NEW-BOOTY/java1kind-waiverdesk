// Copyright © 2026 Devin B. Royal. All Rights Reserved.
// WaiverDesk — token download (the link emailed to buyers; only the
// SHA-256 hash of the token is stored in D1).
// GET /api/download/<token>
import { sha256Hex } from '../../_lib/catalog.js';
import { streamPack } from '../session-download.js';

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

export async function onRequestGet(context) {
  const { env, params } = context;
  const token = String(params.token || '');
  if (!/^[a-f0-9]{64}$/.test(token)) return json({ error: 'bad token' }, 400);
  const hash = await sha256Hex(token);
  const row = await env.DB.prepare(
    `SELECT o.status AS order_status, p.slug AS slug,
            e.revoked_at AS revoked_at, e.expires_at AS expires_at
     FROM entitlements e
     JOIN products p ON p.id = e.product_id
     LEFT JOIN orders o ON o.id = e.source_order_id
     WHERE e.download_token_hash = ?`,
  ).bind(hash).first();
  if (!row) return json({ error: 'unknown token' }, 404);
  if (row.revoked_at || row.order_status === 'refunded') return json({ error: 'download revoked' }, 410);
  if (row.expires_at && new Date(row.expires_at).getTime() < Date.now()) {
    return json({ error: 'download link expired' }, 410);
  }
  await env.DB.prepare('UPDATE entitlements SET download_count = download_count + 1 WHERE download_token_hash = ?')
    .bind(hash).run();
  return streamPack(env, row);
}
// Copyright © 2026 Devin B. Royal. All Rights Reserved.
