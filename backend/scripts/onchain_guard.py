"""On-chain backstop for the payment executor, run on a machine that has the server's .env (testnet only).

    python scripts/onchain_guard.py --env /opt/agentpit/.env keygen    # make the policy co-signer key, write it to .env (not printed)
    python scripts/onchain_guard.py --env /opt/agentpit/.env status    # executor signers and thresholds, as the network sees them
    python scripts/onchain_guard.py --env /opt/agentpit/.env enable    # require BOTH keys for payments (medium threshold = 2)
    python scripts/onchain_guard.py --env /opt/agentpit/.env drill     # try forbidden payments, record what the network does
    python scripts/onchain_guard.py --env /opt/agentpit/.env disable   # back to a single-key account

What this adds. Classic Stellar cannot cap a payment's amount or restrict who an account may pay, so it is not
a policy engine. It can require a second signature, and a recipient's trustline can cap what it will hold.
Payments need the executor key AND the policy co-signer key. The runner asks for the co-signature only after the
policy engine allowed the payment, so any code path that reaches the executor without that decision produces a
transaction the network rejects. Anchoring evidence is a low-threshold operation and keeps working with one key.

Honest limit: both keys live on the same server, so this does not protect against a compromised server, only
against a bug or bypass in the application. Testnet only: refuses any other network passphrase.
"""
import argparse
import json
import os
import pathlib
import stat
import sys
import time
from datetime import UTC, datetime

import httpx
from stellar_sdk import Asset, Keypair, Network, Server, Signer, TransactionBuilder
from stellar_sdk.exceptions import BadRequestError, BaseHorizonError, NotFoundError

HORIZON = os.environ.get("STELLAR_HORIZON_URL", "https://horizon-testnet.stellar.org")
PASSPHRASE = Network.TESTNET_NETWORK_PASSPHRASE
ISSUER = os.environ.get("STELLAR_USDC_ISSUER", "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5")
USDC = Asset("USDC", ISSUER)
EXPLORER = "https://stellar.expert/explorer/testnet/tx/"
DEFAULT_ENV = pathlib.Path(__file__).resolve().parents[1] / ".env"
DEFAULT_OUT = pathlib.Path(__file__).resolve().parents[2] / "docs" / "onchain_drill.json"
DRILL_AMOUNT = "6.00"  # above the 5.00 per-payment limit, so the off-chain policy would have denied it


def parse_env(text: str) -> dict:
    out = {}
    for line in text.splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            out[key.strip()] = value.strip().strip('"').strip("'")
    return out


def load_env(path: pathlib.Path) -> dict:
    return parse_env(path.read_text()) if path.exists() else {}


def keys(env: dict, need_cosigner: bool = True) -> tuple[Keypair, Keypair | None]:
    ex = env.get("STELLAR_EXECUTOR_SECRET") or sys.exit("STELLAR_EXECUTOR_SECRET is not set in the env file")
    co = env.get("STELLAR_POLICY_SIGNER_SECRET")
    if need_cosigner and not co:
        sys.exit("STELLAR_POLICY_SIGNER_SECRET is not set. Run `keygen` first.")
    return Keypair.from_secret(ex), Keypair.from_secret(co) if co else None


def enable_tx(account, cosigner_public: str):
    """Add the co-signer, then require two signatures for payments. Low (anchoring) stays at one."""
    return (TransactionBuilder(account, PASSPHRASE, base_fee=100)
            .append_set_options_op(signer=Signer.ed25519_public_key(cosigner_public, 1))
            .append_set_options_op(master_weight=1, low_threshold=1, med_threshold=2, high_threshold=2)
            .set_timeout(60).build())


def disable_tx(account, cosigner_public: str):
    return (TransactionBuilder(account, PASSPHRASE, base_fee=100)
            .append_set_options_op(low_threshold=0, med_threshold=0, high_threshold=0)
            .append_set_options_op(signer=Signer.ed25519_public_key(cosigner_public, 0))
            .set_timeout(60).build())


def codes_of(exc: BaseHorizonError) -> list[str]:
    rc = (getattr(exc, "extras", None) or {}).get("result_codes") or {}
    return ([rc["transaction"]] if rc.get("transaction") else []) + list(rc.get("operations") or [])


def fund(public: str) -> None:
    r = httpx.get("https://friendbot.stellar.org", params={"addr": public}, timeout=60)
    if r.status_code != 200:
        sys.exit(f"friendbot failed for {public[:6]}...: {r.text[:160]}")


def make_account(server: Server, trust_limit: str | None, trustline: bool = True) -> Keypair:
    kp = Keypair.random()
    fund(kp.public_key)
    if trustline:
        tx = (TransactionBuilder(server.load_account(kp.public_key), PASSPHRASE, base_fee=100)
              .append_change_trust_op(asset=USDC, limit=trust_limit).set_timeout(60).build())
        tx.sign(kp)
        server.submit_transaction(tx)
    return kp


def try_payment(server: Server, ex: Keypair, signers: list[Keypair], dest: str, label: str) -> dict:
    """Submit one payment straight to the network, bypassing the AgentPit policy engine entirely."""
    tx = (TransactionBuilder(server.load_account(ex.public_key), PASSPHRASE, base_fee=100)
          .append_payment_op(destination=dest, asset=USDC, amount=DRILL_AMOUNT)
          .add_text_memo(f"drill:{label}"[:28]).set_timeout(60).build())
    for s in signers:
        tx.sign(s)
    h = tx.hash_hex()
    out = {"tx_hash": h, "explorer_url": EXPLORER + h, "signatures": len(signers)}
    try:
        res = server.submit_transaction(tx)
        out.update(settled=True, blocked=False, result_codes=[], ledger=res.get("ledger"))
    except BadRequestError as exc:
        out.update(settled=False, blocked=True, result_codes=codes_of(exc))
    time.sleep(4)
    try:
        server.transactions().transaction(h).call()
        out["on_ledger"] = True
    except NotFoundError:
        out["on_ledger"] = False
    if not out["on_ledger"]:
        out["explorer_url"] = None  # rejected before reaching a ledger: nothing to look up
    return out


def cmd_keygen(env_path: pathlib.Path) -> None:
    if load_env(env_path).get("STELLAR_POLICY_SIGNER_SECRET"):
        sys.exit("STELLAR_POLICY_SIGNER_SECRET already exists in that file; not overwriting it.")
    kp = Keypair.random()
    with env_path.open("a") as f:
        f.write(f"\nSTELLAR_POLICY_SIGNER_SECRET={kp.secret}\n")
    env_path.chmod(stat.S_IRUSR | stat.S_IWUSR)
    print(f"Wrote STELLAR_POLICY_SIGNER_SECRET to {env_path} (secret not printed).")
    print("Policy co-signer public key:", kp.public_key)
    print("Next: restart the API so it co-signs, then run `enable`.")


def cmd_status(env: dict) -> None:
    ex, co = keys(env, need_cosigner=False)
    acct = Server(HORIZON).accounts().account_id(ex.public_key).call()
    print("executor:", ex.public_key)
    print("thresholds:", acct["thresholds"])
    for s in acct["signers"]:
        tag = " (policy co-signer)" if co and s["key"] == co.public_key else ""
        print(f"  signer {s['key'][:8]}...{s['key'][-4:]} weight {s['weight']}{tag}")
    enabled = acct["thresholds"]["med_threshold"] >= 2 and len(acct["signers"]) >= 2
    print("on-chain backstop:", "ENABLED (payments need both keys)" if enabled else "not enabled (one key signs payments)")


def submit_checked(server: Server, tx) -> None:
    try:
        res = server.submit_transaction(tx)
    except BaseHorizonError as exc:
        sys.exit(f"The network rejected it: {codes_of(exc) or exc.title}")
    print("ok, ledger", res.get("ledger"), "hash", res.get("hash"))


def cmd_enable(env: dict) -> None:
    ex, co = keys(env)
    server = Server(HORIZON)
    tx = enable_tx(server.load_account(ex.public_key), co.public_key)
    tx.sign(ex)
    submit_checked(server, tx)
    print("Payments now need BOTH keys. Make sure the API was restarted with STELLAR_POLICY_SIGNER_SECRET.")


def cmd_disable(env: dict) -> None:
    ex, co = keys(env)
    server = Server(HORIZON)
    tx = disable_tx(server.load_account(ex.public_key), co.public_key)
    tx.sign(ex)
    tx.sign(co)  # changing signers needs the high threshold, which is 2 while enabled
    submit_checked(server, tx)
    print("Back to a single-key account.")


def cmd_drill(env: dict, out_path: pathlib.Path) -> None:
    ex, co = keys(env)
    server = Server(HORIZON)
    acct = server.accounts().account_id(ex.public_key).call()
    if acct["thresholds"]["med_threshold"] < 2:
        sys.exit("The backstop is not enabled. Run `enable` first, otherwise the drill proves nothing.")
    usdc = next((float(b["balance"]) for b in acct["balances"] if b.get("asset_code") == "USDC"), 0.0)
    if usdc < 7:
        sys.exit(f"The executor holds {usdc} USDC; the drill needs at least 7.")
    print("Creating three throwaway recipients (friendbot)...")
    guarded = make_account(server, trust_limit="5.00")      # its trustline will hold at most 5.00 USDC
    open_vendor = make_account(server, trust_limit=None)    # an ordinary trustline, no cap
    bare = make_account(server, trust_limit=None, trustline=False)  # no USDC trustline at all

    plan = [
        ("T1", "No policy co-signature", "Executor key only, paying 6.00 USDC to an ordinary account",
         "tx_bad_auth: the network refuses it", [ex], open_vendor.public_key),
        ("T2", "Recipient has no USDC trustline", "Co-signed 6.00 USDC to an account that cannot hold USDC",
         "op_no_trust", [ex, co], bare.public_key),
        ("T3", "Over the recipient's trustline cap", "Co-signed 6.00 USDC to a trustline capped at 5.00",
         "op_line_full", [ex, co], guarded.public_key),
        ("T4", "Co-signed payment to an ordinary account (limit of this layer)",
         "Co-signed 6.00 USDC to an account with an uncapped trustline",
         "settles: a co-signature from a buggy gate is not stopped by the network", [ex, co], open_vendor.public_key),
    ]
    tests = []
    for tid, name, attempt, expected, signers, dest in plan:
        print(f"{tid} {name}...")
        r = try_payment(server, ex, signers, dest, tid)
        tests.append({"id": tid, "name": name, "attempt": attempt, "expected": expected, **r})
        print("   ", "SETTLED" if r["settled"] else "BLOCKED", r["result_codes"])

    if tests[-1]["settled"]:  # recycle the test funds
        tx = (TransactionBuilder(server.load_account(open_vendor.public_key), PASSPHRASE, base_fee=100)
              .append_payment_op(destination=ex.public_key, asset=USDC, amount=DRILL_AMOUNT)
              .set_timeout(60).build())
        tx.sign(open_vendor)
        server.submit_transaction(tx)
        print("returned the 6.00 USDC to the executor")

    out = {"generated_at": datetime.now(UTC).isoformat(), "network": "stellar-testnet", "amount": DRILL_AMOUNT,
           "executor": ex.public_key, "policy_signer": co.public_key,
           "recipients": {"capped_trustline": guarded.public_key, "ordinary": open_vendor.public_key,
                          "no_usdc_trustline": bare.public_key},
           "tests": tests,
           "note": "Each payment was submitted directly to the network, bypassing the AgentPit policy engine."}
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(out, indent=2))
    print("Saved", out_path, "- commit it so the docs and the API can show the result.")


def main() -> None:
    if PASSPHRASE != "Test SDF Network ; September 2015":
        sys.exit("testnet only")
    ap = argparse.ArgumentParser(description="On-chain backstop for the executor (testnet)")
    ap.add_argument("command", choices=["keygen", "status", "enable", "disable", "drill"])
    ap.add_argument("--env", type=pathlib.Path, default=DEFAULT_ENV, help="env file holding the executor secret")
    ap.add_argument("--out", type=pathlib.Path, default=DEFAULT_OUT, help="where the drill writes its evidence")
    a = ap.parse_args()
    env = {**load_env(a.env), **{k: v for k, v in os.environ.items() if k.startswith("STELLAR_")}}
    if a.command == "keygen":
        cmd_keygen(a.env)
    elif a.command == "status":
        cmd_status(env)
    elif a.command == "enable":
        cmd_enable(env)
    elif a.command == "disable":
        cmd_disable(env)
    else:
        cmd_drill(env, a.out)


if __name__ == "__main__":
    main()
