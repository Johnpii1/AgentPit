"""Set up and check the x402 payment rail, run on a machine that has the server's .env (testnet only).

    python scripts/x402_setup.py --env /opt/agentpit/.env setup    # make the buyer wallet, fund it, add the USDC trustline
    python scripts/x402_setup.py --env /opt/agentpit/.env status   # buyer address and balances as the network sees them
    python scripts/x402_setup.py --env /opt/agentpit/.env probe    # pay 0.10 USDC to the allowlisted vendor over x402

The buyer wallet is separate from the payment executor and holds only a small balance, so a bug cannot spend
more than that. `setup` writes X402_BUYER_SECRET to the env file without printing it. After it runs, send the
buyer some testnet USDC (https://faucet.circle.com, Stellar testnet) and run `probe`; the rail is proven only
when `probe` prints CONFIRMED with a transaction hash you can open in the explorer.
"""
import argparse
import os
import pathlib
import stat
import sys

import httpx
from stellar_sdk import Asset, Keypair, Server, TransactionBuilder
from stellar_sdk.exceptions import BaseHorizonError, NotFoundError

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))

from app.config import Settings  # noqa: E402
from app.services.x402 import X402Rail  # noqa: E402

PASSPHRASE = "Test SDF Network ; September 2015"
DEFAULT_ENV = pathlib.Path(__file__).resolve().parents[1] / ".env"
EXPLORER = "https://stellar.expert/explorer/testnet/tx/"
PROBE_AMOUNT = "0.10"


def parse_env(text: str) -> dict:
    out = {}
    for line in text.splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            out[key.strip()] = value.strip().strip('"').strip("'")
    return out


def balances_of(account: dict) -> dict:
    """{'XLM': '9999.99', 'USDC': '20.0000000'} from a Horizon account document."""
    return {b.get("asset_code", "XLM"): b["balance"] for b in account.get("balances", [])}


def horizon(settings: Settings) -> Server:
    return Server(settings.stellar_horizon_url)


def load_settings(env_path: pathlib.Path) -> Settings:
    if Settings().stellar_network_passphrase != PASSPHRASE:
        sys.exit("testnet only")
    return Settings(_env_file=str(env_path))


def cmd_setup(env_path: pathlib.Path) -> None:
    env = parse_env(env_path.read_text()) if env_path.exists() else {}
    secret = env.get("X402_BUYER_SECRET")
    if secret:
        kp = Keypair.from_secret(secret)
        print("X402_BUYER_SECRET already exists; keeping it.")
    else:
        kp = Keypair.random()
        with env_path.open("a") as f:
            f.write(f"\nX402_BUYER_SECRET={kp.secret}\n")
        env_path.chmod(stat.S_IRUSR | stat.S_IWUSR)
        print(f"Wrote X402_BUYER_SECRET to {env_path} (secret not printed).")
    settings = Settings(_env_file=str(env_path))
    server = horizon(settings)
    try:
        account = server.accounts().account_id(kp.public_key).call()
    except NotFoundError:
        r = httpx.get("https://friendbot.stellar.org", params={"addr": kp.public_key}, timeout=60)
        if r.status_code != 200:
            sys.exit(f"friendbot failed: {r.text[:160]}")
        account = server.accounts().account_id(kp.public_key).call()
        print("Funded the account with testnet XLM.")
    usdc = Asset("USDC", settings.stellar_usdc_issuer)
    if "USDC" not in balances_of(account):
        tx = (TransactionBuilder(server.load_account(kp.public_key), PASSPHRASE, base_fee=100)
              .append_change_trust_op(asset=usdc).set_timeout(60).build())
        tx.sign(kp)
        try:
            server.submit_transaction(tx)
        except BaseHorizonError as exc:
            sys.exit(f"The network rejected the trustline: {exc.title}")
        print("Added the USDC trustline.")
    print("Buyer address:", kp.public_key)
    print("Next: send it testnet USDC at https://faucet.circle.com (Stellar testnet), then run `probe`.")


def cmd_status(env_path: pathlib.Path) -> None:
    settings = load_settings(env_path)
    if not settings.x402_buyer_secret:
        sys.exit("X402_BUYER_SECRET is not set. Run `setup` first.")
    kp = Keypair.from_secret(settings.x402_buyer_secret)
    print("buyer:", kp.public_key)
    try:
        bal = balances_of(horizon(settings).accounts().account_id(kp.public_key).call())
    except NotFoundError:
        sys.exit("The buyer account does not exist on the network yet. Run `setup`.")
    for code, amount in bal.items():
        print(f"  {code} {amount}")
    print("facilitator key:", "set" if settings.x402_facilitator_api_key else "NOT SET")
    print("x402 rail:", "ready" if bal.get("USDC") and settings.x402_facilitator_api_key else "not ready")


def cmd_probe(env_path: pathlib.Path) -> None:
    settings = load_settings(env_path)
    if not (settings.x402_buyer_secret and settings.x402_facilitator_api_key):
        sys.exit("Both X402_BUYER_SECRET and X402_FACILITATOR_API_KEY must be set.")
    rail = X402Rail(settings)
    print(f"Paying {PROBE_AMOUNT} USDC to {settings.allowed_vendor[:8]}... over x402 (testnet)...")
    r = rail.execute(request_id="probe", recipient=settings.allowed_vendor, amount=PROBE_AMOUNT, asset="USDC")
    print("result:", r.status)
    if r.tx_hash:
        print("transaction:", r.tx_hash)
        print("explorer:", EXPLORER + r.tx_hash)
    if r.error:
        print("detail:", r.error)
    sys.exit(0 if r.status == "CONFIRMED" else 1)


def main() -> None:
    ap = argparse.ArgumentParser(description="x402 payment rail setup (testnet)")
    ap.add_argument("command", choices=["setup", "status", "probe"])
    ap.add_argument("--env", type=pathlib.Path, default=DEFAULT_ENV, help="env file holding the secrets")
    a = ap.parse_args()
    {"setup": cmd_setup, "status": cmd_status, "probe": cmd_probe}[a.command](a.env)


if __name__ == "__main__":
    main()
