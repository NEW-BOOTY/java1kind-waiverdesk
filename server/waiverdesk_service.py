# Copyright © 2026 Devin B. Royal. All Rights Reserved.
"""WaiverDesk checkout + entitlement service (Phase 3, test-mode only).

Stdlib-only. Implements the fulfillment rules from the directive:
- Fulfillment is driven ONLY by a signature-verified payment event,
  never by a customer reaching a success URL (there is no such path here).
- Webhook processing is idempotent: orders.provider_event_id is UNIQUE,
  so a duplicate webhook cannot duplicate an entitlement.
- Live payment keys are refused outright. Live activation is a separate,
  owner-authorized Phase 5 step and is not implemented here.
- Downloads use HMAC-signed, time-limited tokens checked against a live
  entitlement. Refunds revoke the entitlement they paid for.
- No raw card data is ever accepted or stored.
"""
import hashlib
import hmac
import json
import sqlite3
import time
from pathlib import Path

SCHEMA = Path(__file__).resolve().parent.parent / "db" / "migrations" / "0001_init.sql"


class LiveModeRefused(RuntimeError):
    pass


def assert_test_mode(secret_key: str) -> None:
    if secret_key.startswith("sk_live") or secret_key.startswith("rk_live"):
        raise LiveModeRefused("Live payment keys are refused in this build. "
                              "Live activation requires explicit owner authorization (Phase 5).")
    if not (secret_key.startswith("sk_test") or secret_key.startswith("rk_test")):
        raise ValueError("A test-mode secret key is required.")


def verify_webhook_signature(payload: bytes, header: str, webhook_secret: str, tolerance: int = 300, now: int = None) -> bool:
    """Stripe-style signature check: header 't=<ts>,v1=<hex hmac-sha256 of "<ts>.<payload>">'."""
    try:
        parts = dict(p.split("=", 1) for p in header.split(","))
        ts = int(parts["t"])
        sig = parts["v1"]
    except (ValueError, KeyError):
        return False
    now = int(time.time()) if now is None else now
    if abs(now - ts) > tolerance:
        return False
    signed = f"{ts}.".encode() + payload
    expected = hmac.new(webhook_secret.encode(), signed, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, sig)


class Store:
    def __init__(self, db_path=":memory:"):
        self.db = sqlite3.connect(db_path)
        self.db.row_factory = sqlite3.Row
        self.db.executescript(SCHEMA.read_text(encoding="utf-8"))

    def add_product(self, slug, title, kind, price_cents):
        cur = self.db.execute(
            "INSERT INTO products (slug, title, kind, price_cents, is_active) VALUES (?,?,?,?,1)",
            (slug, title, kind, price_cents))
        self.db.commit()
        return cur.lastrowid

    def get_or_create_customer(self, email, provider_customer_id=None):
        row = self.db.execute("SELECT id FROM customers WHERE email=?", (email,)).fetchone()
        if row:
            return row["id"]
        cur = self.db.execute("INSERT INTO customers (email, provider_customer_id) VALUES (?,?)",
                              (email, provider_customer_id))
        self.db.commit()
        return cur.lastrowid


def handle_payment_event(store: Store, event: dict) -> str:
    """Process one verified payment event. Returns a status string.
    Idempotent: replaying the same event id changes nothing."""
    etype = event.get("type")
    data = event.get("data", {})
    event_id = event.get("id")
    if not event_id:
        raise ValueError("event id is required")
    if etype == "checkout.session.completed":
        existing = store.db.execute("SELECT id FROM orders WHERE provider_event_id=?", (event_id,)).fetchone()
        if existing:
            return "duplicate_ignored"
        customer_id = store.get_or_create_customer(data["customer_email"], data.get("provider_customer_id"))
        cur = store.db.execute(
            "INSERT INTO orders (customer_id, product_id, provider, provider_event_id, amount_cents, currency, status) "
            "VALUES (?,?,?,?,?,?, 'paid')",
            (customer_id, data["product_id"], data.get("provider", "stripe"), event_id,
             data["amount_cents"], data.get("currency", "USD")))
        store.db.execute(
            "INSERT INTO entitlements (customer_id, product_id, source_order_id) VALUES (?,?,?)",
            (customer_id, data["product_id"], cur.lastrowid))
        store.db.commit()
        return "fulfilled"
    if etype == "charge.refunded":
        order = store.db.execute("SELECT id FROM orders WHERE provider_event_id=?",
                                 (data.get("payment_event_id"),)).fetchone()
        if not order:
            return "order_not_found"
        store.db.execute("UPDATE orders SET status='refunded' WHERE id=?", (order["id"],))
        store.db.execute("UPDATE entitlements SET revoked_at=datetime('now') WHERE source_order_id=? AND revoked_at IS NULL",
                         (order["id"],))
        store.db.commit()
        return "refunded_entitlement_revoked"
    if etype == "invoice.payment_failed":
        store.db.execute(
            "INSERT INTO ops_alerts (kind, detail) VALUES ('fulfillment_failure', ?)",
            (f"payment failed: {json.dumps(data)[:200]}",))
        store.db.commit()
        return "failure_recorded"
    return "ignored_unknown_type"


def has_entitlement(store: Store, customer_id: int, product_id: int) -> bool:
    row = store.db.execute(
        "SELECT id FROM entitlements WHERE customer_id=? AND product_id=? AND revoked_at IS NULL "
        "AND (expires_at IS NULL OR expires_at > datetime('now'))",
        (customer_id, product_id)).fetchone()
    return row is not None


def make_download_token(secret: str, customer_id: int, product_id: int, ttl_seconds: int = 900, now: int = None) -> str:
    now = int(time.time()) if now is None else now
    exp = now + ttl_seconds
    msg = f"{customer_id}:{product_id}:{exp}"
    sig = hmac.new(secret.encode(), msg.encode(), hashlib.sha256).hexdigest()
    return f"{msg}:{sig}"


def verify_download_token(store: Store, secret: str, token: str, now: int = None) -> bool:
    now = int(time.time()) if now is None else now
    try:
        cid, pid, exp, sig = token.split(":")
        cid, pid, exp = int(cid), int(pid), int(exp)
    except ValueError:
        return False
    msg = f"{cid}:{pid}:{exp}"
    expected = hmac.new(secret.encode(), msg.encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, sig):
        return False
    if now > exp:
        return False
    return has_entitlement(store, cid, pid)
# Copyright © 2026 Devin B. Royal. All Rights Reserved.
