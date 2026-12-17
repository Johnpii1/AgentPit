"""Independently verify a run's evidence. Needs only httpx.

    python scripts/verify_evidence.py RUN_ID [--base https://79-72-86-238.sslip.io]

Checks: (1) sha256 of the raw stored report equals the published hash;
        (2) if the hash was anchored on Stellar, the transaction memo equals it.
"""
import argparse
import base64
import hashlib
import sys

import httpx

ap = argparse.ArgumentParser()
ap.add_argument("run_id")
ap.add_argument("--base", default="https://79-72-86-238.sslip.io")
ap.add_argument("--horizon", default="https://horizon-testnet.stellar.org")
args = ap.parse_args()

c = httpx.Client(base_url=args.base, timeout=30)
r = c.get(f"/api/runs/{args.run_id}/evidence")
if r.status_code != 200:
    sys.exit(f"no evidence: {r.status_code} {r.text}")
meta = r.json()
if meta["status"] != "stored":
    sys.exit(f"evidence was not stored (status={meta['status']})")
raw = c.get(f"/api/runs/{args.run_id}/evidence/raw").content
digest = hashlib.sha256(raw).hexdigest()
ok = digest == meta["sha256"]
print(f"stored report: {len(raw)} bytes, sha256 {digest}")
print("1) hash matches the published hash:", "YES" if ok else "NO  <-- MISMATCH")
anchor = meta.get("anchor")
if not anchor or not anchor.get("tx_hash"):
    print("2) on-chain anchor: none for this run")
    sys.exit(0 if ok else 1)
tx = httpx.get(f"{args.horizon}/transactions/{anchor['tx_hash']}", timeout=30).json()
memo_hex = base64.b64decode(tx["memo"]).hex() if tx.get("memo_type") == "hash" else None
on_chain = memo_hex == digest and tx.get("successful") is True
print(f"2) Stellar tx {anchor['tx_hash']} (ledger {tx.get('ledger')}): memo matches report hash:",
      "YES" if on_chain else "NO  <-- MISMATCH")
print("   ", anchor["explorer_url"])
sys.exit(0 if ok and on_chain else 1)
