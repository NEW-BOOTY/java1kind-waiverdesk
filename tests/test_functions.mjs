// Copyright © 2026 Devin B. Royal. All Rights Reserved.
// WaiverDesk — local integration tests for the Pages Functions.
// Runs the real function code against mock D1/R2 bindings.
// Usage: node tests/test_functions.mjs
import assert from 'node:assert';
import crypto from 'node:crypto';
import { onRequestPost } from '../functions/api/stripe-webhook.js';
import { onRequestGet as statusGet } from '../functions/api/session-status.js';
import { onRequestGet as downloadGet } from '../functions/api/session-download.js';

const SECRET = 'whsec_test_local_only';

function mockDb(store) {
  return {
    prepare(sql) {
      return {
        bind(...args) {
          this.args = args;
          return this;
        },
        async first() {
          if (sql.includes('FROM products WHERE slug')) return { id: 7 };
          if (sql.includes('FROM customers WHERE email')) return { id: 3 };
          if (sql.includes('INSERT INTO orders')) { store.orderArgs = this.args; return { id: 42 }; }
          if (sql.includes('provider_session_id = ?')) return store.sessionRow || null;
          return null;
        },
        async run() {
          store.calls.push({ sql, args: this.args });
          if (sql.includes('INSERT INTO entitlements')) store.entitlementArgs = this.args;
          return { success: true };
        },
      };
    },
  };
}

function sign(body, secret, t = Math.floor(Date.now() / 1000)) {
  const sig = crypto.createHmac('sha256', secret).update(`${t}.${body}`).digest('hex');
  return `t=${t},v1=${sig}`;
}

const session = {
  id: 'cs_live_test123', object: 'checkout.session', payment_link: 'plink_1UdhdFRaGs0uOYmYAUrYRB54',
  customer_details: { email: 'buyer@example.com' }, amount_total: 900, currency: 'usd',
  payment_intent: 'pi_test123',
};
const event = { id: 'evt_test1', object: 'event', type: 'checkout.session.completed', data: { object: session } };
const body = JSON.stringify(event);

const store = { calls: [] };
const env = { DB: mockDb(store), STRIPE_WEBHOOK_SECRET: SECRET, PRODUCTS: { async get() { return null; } } };

// 1. Good signature fulfills.
let res = await onRequestPost({ request: new Request('https://x/api/stripe-webhook', {
  method: 'POST', headers: { 'stripe-signature': sign(body, SECRET) }, body,
}), env });
assert.equal(res.status, 200, 'good signature should return 200');
assert.ok(store.orderArgs, 'order insert was called');
assert.ok(store.entitlementArgs, 'entitlement insert was called');
assert.equal(store.entitlementArgs[4].length, 64, 'stored token value is a 64-char hash');
console.log('PASS webhook fulfills on valid signature');

// 2. Bad signature rejected.
store.calls = [];
res = await onRequestPost({ request: new Request('https://x/api/stripe-webhook', {
  method: 'POST', headers: { 'stripe-signature': sign(body, 'whsec_wrong') }, body,
}), env });
assert.equal(res.status, 400, 'bad signature should return 400');
assert.equal(store.calls.length, 0, 'no DB writes on bad signature');
console.log('PASS webhook rejects bad signature');

// 3. Stale timestamp rejected.
const old = Math.floor(Date.now() / 1000) - 1000;
res = await onRequestPost({ request: new Request('https://x/api/stripe-webhook', {
  method: 'POST', headers: { 'stripe-signature': sign(body, SECRET, old) }, body,
}), env });
assert.equal(res.status, 400, 'stale timestamp should return 400');
console.log('PASS webhook rejects stale timestamp');

// 4. session-status readiness for a paid, unrevoked order.
store.sessionRow = { order_status: 'paid', slug: 'texas-starter-pack', title: 'TX Pack', revoked_at: null, expires_at: new Date(Date.now() + 86400000).toISOString() };
res = await statusGet({ request: new Request('https://x/api/session-status?session_id=cs_live_test123'), env });
let data = await res.json();
assert.equal(data.ready, true, 'paid order should be ready');
console.log('PASS session-status ready for paid order');

// 5. Refunded order is not downloadable.
store.sessionRow = { order_status: 'refunded', slug: 'texas-starter-pack', title: 'TX Pack', revoked_at: '2026-10-27', expires_at: new Date(Date.now() + 86400000).toISOString() };
res = await downloadGet({ request: new Request('https://x/api/session-download?session_id=cs_live_test123'), env });
assert.equal(res.status, 410, 'refunded order download should be 410');
console.log('PASS session-download blocks refunded order');

console.log('ALL FUNCTION TESTS PASS');
// Copyright © 2026 Devin B. Royal. All Rights Reserved.
