"""Stellar TESTNET proof, run on your own machine (needs internet).

    python scripts/stellar_proof.py setup     # make 2 throwaway keys, fund via friendbot, add USDC trustlines
    python scripts/stellar_proof.py balance   # show XLM / USDC balances
    python scripts/stellar_proof.py pay 5.00  # executor -> vendor, prints the tx hash and explorer link
    python scripts/stellar_proof.py env       # append STELLAR_EXECUTOR_SECRET + ALLOWED_VENDOR to backend/.env (prints no secret)
    python scripts/stellar_proof.py sweep     # vendor sends all its USDC back to the executor (recycle test funds)

Secrets are written ONLY to backend/.stellar-testnet.json (git-ignored, chmod 600). Never paste them anywhere.
Testnet only: refuses to run if the passphrase is not the testnet one.
"""
import json
import os
import pathlib
import stat
import sys

import httpx
from stellar_sdk import Asset, Keypair, Network, Server, TransactionBuilder
from stellar_sdk.exceptions import BaseHorizonError

HORIZON = os.environ.get("STELLAR_HORIZON_URL", "https://horizon-testnet.stellar.org")
PASSPHRASE = Network.TESTNET_NETWORK_PASSPHRASE
ISSUER = os.environ.get("STELLAR_USDC_ISSUER", "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5")
EXPLORER = "https://stellar.expert/explorer/testnet/tx/"
STORE = pathlib.Path(__file__).resolve().parents[1] / ".stellar-testnet.json"
USDC = Asset("USDC", ISSUER)


def load() -> dict:
    if not STORE.exists():
        sys.exit("Run `setup` first.")
    return json.loads(STORE.read_text())


def save(d: dict) -> None:
    STORE.write_text(json.dumps(d, indent=2))
    STORE.chmod(stat.S_IRUSR | stat.S_IWUSR)


def fund(public: str) -> None:
    r = httpx.get("https://friendbot.stellar.org", params={"addr": public}, timeout=60)
    print(f"  friendbot {public[:6]}...: HTTP {r.status_code}")
    if r.status_code != 200 and "already funded" not in r.text.lower() and "createAccountAlreadyExist" not in r.text:
        sys.exit("friendbot failed: " + r.text[:200])


def add_trustline(server: Server, secret: str) -> None:
    kp = Keypair.from_secret(secret)
    tx = (TransactionBuilder(server.load_account(kp.public_key), PASSPHRASE, base_fee=100)
          .append_change_trust_op(asset=USDC).set_timeout(60).build())
    tx.sign(kp)
    res = server.submit_transaction(tx)
    print(f"  trustline {kp.public_key[:6]}...: ledger {res['ledger']} hash {res['hash']}")


def balances(server: Server, public: str) -> dict:
    out = {}
    for b in server.accounts().account_id(public).call()["balances"]:
        key = "XLM" if b["asset_type"] == "native" else f"{b.get('asset_code')}:{b.get('asset_issuer', '')[:6]}"
        out[key] = b["balance"]
    return out


def cmd_setup() -> None:
    if STORE.exists():
        sys.exit(f"{STORE.name} already exists; delete it to start over.")
    ex, vendor = Keypair.random(), Keypair.random()
    save({"executor_secret": ex.secret, "executor_public": ex.public_key,
          "vendor_secret": vendor.secret, "vendor_public": vendor.public_key})
    server = Server(HORIZON)
    print("Funding with friendbot...")
    fund(ex.public_key)
    fund(vendor.public_key)
    print("Adding USDC trustlines...")
    add_trustline(server, ex.secret)
    add_trustline(server, vendor.secret)
    print("\nNEXT: get testnet USDC for the EXECUTOR address below from https://faucet.circle.com")
    print("      (choose the Stellar testnet option if it is listed), then run `balance`.")
    print("EXECUTOR PUBLIC KEY:", ex.public_key)
    print("VENDOR   PUBLIC KEY:", vendor.public_key, "(this goes in ALLOWED_VENDOR)")


def cmd_balance() -> None:
    d, server = load(), Server(HORIZON)
    for name in ("executor", "vendor"):
        print(name, d[f"{name}_public"])
        for k, v in balances(server, d[f"{name}_public"]).items():
            print("   ", k, v)


def cmd_pay(amount: str) -> None:
    d, server = load(), Server(HORIZON)
    kp = Keypair.from_secret(d["executor_secret"])
    tx = (TransactionBuilder(server.load_account(kp.public_key), PASSPHRASE, base_fee=100)
          .append_payment_op(destination=d["vendor_public"], asset=USDC, amount=amount)
          .add_text_memo("agentpit-proof").set_timeout(60).build())
    tx.sign(kp)
    try:
        res = server.submit_transaction(tx)
    except BaseHorizonError as exc:
        sys.exit(f"Horizon rejected the payment: {exc.status} {exc.title} {exc.extras}")
    h = res["hash"]
    got = server.transactions().transaction(h).call()  # independent lookup by hash
    print("successful:", got["successful"], "| ledger:", got["ledger"])
    print("hash:", h)
    print("explorer:", EXPLORER + h)


def cmd_env() -> None:
    d = load()
    env = STORE.parent / ".env"
    existing = env.read_text() if env.exists() else ""
    lines = {"STELLAR_EXECUTOR_SECRET": d["executor_secret"], "ALLOWED_VENDOR": d["vendor_public"]}
    kept = [ln for ln in existing.splitlines() if ln.split("=", 1)[0] not in lines]
    env.write_text("\n".join(kept + [f"{k}={v}" for k, v in lines.items()]) + "\n")
    env.chmod(stat.S_IRUSR | stat.S_IWUSR)
    print(f"Wrote STELLAR_EXECUTOR_SECRET and ALLOWED_VENDOR to {env.name} (secret not printed).")
    print("ALLOWED_VENDOR =", d["vendor_public"])


def cmd_sweep() -> None:
    d, server = load(), Server(HORIZON)
    key = f"USDC:{ISSUER[:6]}"
    amount = balances(server, d["vendor_public"]).get(key, "0")
    if float(amount) <= 0:
        sys.exit("vendor has no USDC")
    kp = Keypair.from_secret(d["vendor_secret"])
    tx = (TransactionBuilder(server.load_account(kp.public_key), PASSPHRASE, base_fee=100)
          .append_payment_op(destination=d["executor_public"], asset=USDC, amount=amount)
          .set_timeout(60).build())
    tx.sign(kp)
    res = server.submit_transaction(tx)
    print(f"swept {amount} USDC back to executor; hash {res['hash']}")


if __name__ == "__main__":
    if PASSPHRASE != "Test SDF Network ; September 2015":
        sys.exit("testnet only")
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "setup":
        cmd_setup()
    elif cmd == "balance":
        cmd_balance()
    elif cmd == "env":
        cmd_env()
    elif cmd == "sweep":
        cmd_sweep()
    elif cmd == "pay" and len(sys.argv) == 3:
        cmd_pay(sys.argv[2])
    else:
        sys.exit(__doc__)
