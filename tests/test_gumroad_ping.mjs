// Copyright © 2026 Devin B. Royal. All Rights Reserved.
// WaiverDesk — local tests for the Gumroad Ping Pages Function.
// Runs the real function code against a mock D1 binding.
// Usage: node tests/test_gumroad_ping.mjs
// Note: GUMROAD_PRODUCTS ships empty by design (no account yet), so the
// "records a sale" path is exercised by injecting a mapped product id
// into the shared catalog object before importing the handler's deps —
// the handler reads the same module instance.
import assert from 'node:assert';
import { GUMROAD_PRODUCTS } from '../functions/_lib/gumroad-catalog.js';
import { onRequestPost } from '../functions/api/gumroad-ping.js';

GUMROAD_PRODUCTS['gr_prod_tx'] = { slug: 'texas-starter-pack' };

const SELLER = 'seller_TEST123';

function mockDb(store) {
  return {
    prepare(sql) {
      return {
        bind(...args) { this.args = args; return this; },
        async first() {
          if (sql.includes('FROM products WHERE slug')) return { id: 7 };
          if (sql.includes('FROM customers WHERE email')) return { id: 3 };
          if (sql.includes('FROM orders WHERE provider_event_id') || sql.includes("provider = 'gumroad'")) {
            return store.orderRow || null;
          }
          return null;
        },
        async run() {
          store.calls.push({ sql, args: this.args });
          if (sql.includes('INSERT INTO orders')) {
            if (store.failUnique) throw new Error('UNIQUE constraint failed: orders.provider_event_id');
            store.orderArgs = this.args;
            store.orderRow = { id: 42 };
          }
          if (sql.includes('INSERT INTO entitlements')) store.entitlementArgs = this.args;
          if (sql.includes('INSERT INTO ops_alerts')) store.alerts.push(this.args);
          return { success: true };
        },
      };
    },
  };
}

function ping(fields) {
  const body = new URLSearchParams(fields);
  return new Request('https://x/api/gumroad-ping', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
}

const sale = {
  seller_id: SELLER, product_id: 'gr_prod_tx', product_name: 'Texas Starter Pack',
  email: 'buyer@example.com', sale_id: 'sale_1', price: '900', currency: 'USD',
};

// 1. Unconfigured channel is inert: 503, no DB access needed.
let store = { calls: [], alerts: [] };
let res = await onRequestPost({ request: ping(sale), env: { DB: mockDb(store) } });
assert.equal(res.status, 503, 'unconfigured should return 503');
console.log('PASS ping inert (503) when GUMROAD_SELLER_ID unset');

// 2. Wrong seller_id rejected, no writes.
store = { calls: [], alerts: [] };
res = await onRequestPost({
  request: ping({ ...sale, seller_id: 'seller_WRONG' }),
  env: { DB: mockDb(store), GUMROAD_SELLER_ID: SELLER },
});
assert.equal(res.status, 401, 'wrong seller_id should return 401');
assert.equal(store.calls.length, 0, 'no DB writes on seller mismatch');
console.log('PASS ping rejects wrong seller_id with no writes');

// 3. Valid sale records order + entitlement, no download token.
store = { calls: [], alerts: [] };
res = await onRequestPost({ request: ping(sale), env: { DB: mockDb(store), GUMROAD_SELLER_ID: SELLER } });
assert.equal(res.status, 200, 'valid sale should return 200');
assert.ok(store.orderArgs, 'order insert called');
assert.equal(store.orderArgs[2], 'sale_1', 'idempotency key is the sale_id');
assert.equal(store.orderArgs[3], 900, 'amount stored in cents');
assert.ok(store.entitlementArgs, 'entitlement insert called');
assert.equal(store.entitlementArgs.length, 3, 'gumroad entitlement carries no token/expiry');
console.log('PASS valid sale records order + entitlement');

// 4. Duplicate delivery (UNIQUE) acks 200 — Gumroad retries non-200.
store = { calls: [], alerts: [], failUnique: true };
res = await onRequestPost({ request: ping(sale), env: { DB: mockDb(store), GUMROAD_SELLER_ID: SELLER } });
assert.equal(res.status, 200, 'duplicate should still ack 200');
console.log('PASS duplicate ping acks 200');

// 5. Test ping: alert only, no order.
store = { calls: [], alerts: [] };
res = await onRequestPost({
  request: ping({ ...sale, test: 'true', sale_id: 'sale_test' }),
  env: { DB: mockDb(store), GUMROAD_SELLER_ID: SELLER },
});
assert.equal(res.status, 200);
assert.ok(!store.orderArgs, 'test ping must not create an order');
assert.equal(store.alerts.length, 1, 'test ping recorded as ops alert');
console.log('PASS test ping alerts only, no order');

// 6. Refund ping revokes.
store = { calls: [], alerts: [], orderRow: { id: 42 } };
res = await onRequestPost({
  request: ping({ ...sale, refunded: 'true' }),
  env: { DB: mockDb(store), GUMROAD_SELLER_ID: SELLER },
});
assert.equal(res.status, 200);
assert.ok(store.calls.some((c) => c.sql.includes("status = 'refunded'")), 'order marked refunded');
assert.ok(store.calls.some((c) => c.sql.includes('revoked_at')), 'entitlement revoked');
console.log('PASS refund ping marks refunded + revokes');

// 7. Unmapped product: ack 200 with alert, no order (no mis-attribution).
store = { calls: [], alerts: [] };
res = await onRequestPost({
  request: ping({ ...sale, product_id: 'gr_unknown', sale_id: 'sale_9' }),
  env: { DB: mockDb(store), GUMROAD_SELLER_ID: SELLER },
});
assert.equal(res.status, 200);
assert.ok(!store.orderArgs, 'unmapped product must not create an order');
assert.equal(store.alerts.length, 1, 'unmapped product alerted');
console.log('PASS unmapped product alerts, no order');

console.log('ALL GUMROAD PING TESTS PASS');
// Copyright © 2026 Devin B. Royal. All Rights Reserved.
