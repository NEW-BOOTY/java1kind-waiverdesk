# Copyright © 2026 Devin B. Royal. All Rights Reserved.
import hashlib
import hmac
import json
import sys
import time
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "server"))
from waiverdesk_service import (LiveModeRefused, Store, assert_test_mode,
                                handle_payment_event, has_entitlement,
                                make_download_token, verify_download_token,
                                verify_webhook_signature)

SECRET = "whsec_test_example"
DL_SECRET = "dl_test_secret"


def sign(payload: bytes, ts: int, secret=SECRET):
    sig = hmac.new(secret.encode(), f"{ts}.".encode() + payload, hashlib.sha256).hexdigest()
    return f"t={ts},v1={sig}"


def paid_event(eid="evt_1", pid=1):
    return {"id": eid, "type": "checkout.session.completed",
            "data": {"customer_email": "buyer@example.com", "product_id": pid,
                     "amount_cents": 900, "provider": "stripe"}}


class ServiceTests(unittest.TestCase):
    def setUp(self):
        self.store = Store()
        self.pid = self.store.add_product("texas-starter", "Texas Starter Pack", "one_time", 900)

    def test_live_key_refused(self):
        with self.assertRaises(LiveModeRefused):
            assert_test_mode("sk_live_abc")
        assert_test_mode("sk_test_abc")  # must not raise

    def test_webhook_signature_valid_and_invalid(self):
        payload = json.dumps(paid_event()).encode()
        now = int(time.time())
        self.assertTrue(verify_webhook_signature(payload, sign(payload, now), SECRET, now=now))
        self.assertFalse(verify_webhook_signature(payload, sign(payload, now, "whsec_wrong"), SECRET, now=now))
        self.assertFalse(verify_webhook_signature(payload, sign(payload, now - 10000), SECRET, now=now))  # stale

    def test_fulfillment_and_duplicate_webhook(self):
        self.assertEqual(handle_payment_event(self.store, paid_event(pid=self.pid)), "fulfilled")
        self.assertEqual(handle_payment_event(self.store, paid_event(pid=self.pid)), "duplicate_ignored")
        n = self.store.db.execute("SELECT COUNT(*) c FROM entitlements").fetchone()["c"]
        self.assertEqual(n, 1)
        cid = self.store.db.execute("SELECT id FROM customers").fetchone()["id"]
        self.assertTrue(has_entitlement(self.store, cid, self.pid))

    def test_refund_revokes_entitlement(self):
        handle_payment_event(self.store, paid_event(pid=self.pid))
        out = handle_payment_event(self.store, {"id": "evt_2", "type": "charge.refunded",
                                                "data": {"payment_event_id": "evt_1"}})
        self.assertEqual(out, "refunded_entitlement_revoked")
        cid = self.store.db.execute("SELECT id FROM customers").fetchone()["id"]
        self.assertFalse(has_entitlement(self.store, cid, self.pid))

    def test_download_token_lifecycle(self):
        handle_payment_event(self.store, paid_event(pid=self.pid))
        cid = self.store.db.execute("SELECT id FROM customers").fetchone()["id"]
        now = int(time.time())
        tok = make_download_token(DL_SECRET, cid, self.pid, ttl_seconds=60, now=now)
        self.assertTrue(verify_download_token(self.store, DL_SECRET, tok, now=now + 10))
        self.assertFalse(verify_download_token(self.store, DL_SECRET, tok, now=now + 3600))  # expired
        self.assertFalse(verify_download_token(self.store, DL_SECRET, tok + "x", now=now))  # tampered
        self.assertFalse(verify_download_token(self.store, DL_SECRET,
                                               make_download_token(DL_SECRET, 999, self.pid, now=now), now=now))  # no entitlement

    def test_failed_payment_records_alert_only(self):
        out = handle_payment_event(self.store, {"id": "evt_9", "type": "invoice.payment_failed", "data": {}})
        self.assertEqual(out, "failure_recorded")
        n = self.store.db.execute("SELECT COUNT(*) c FROM entitlements").fetchone()["c"]
        self.assertEqual(n, 0)


if __name__ == "__main__":
    unittest.main(verbosity=2)
# Copyright © 2026 Devin B. Royal. All Rights Reserved.
