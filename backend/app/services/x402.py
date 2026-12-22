"""x402 payment rail on Stellar testnet (scheme "exact").

How a payment moves:
  1. The payment requirements (network, USDC contract, payTo, amount in base units) are built from a payment the
     policy engine has ALREADY allowed. This module never decides whether a payment is allowed.
  2. The buyer builds a Soroban `transfer(from, to, amount)` call on the USDC contract, simulates it, and signs
     only the authorization entry for `from`. The envelope carries no signature; the facilitator rebuilds and
     submits it and sponsors the fee.
  3. The facilitator's /verify checks the payload, then /settle submits it and returns the transaction hash.

The buyer wallet is a dedicated testnet account with a small balance (X402_BUYER_SECRET). The result type is the
same ExecResult the classic executor returns, so the runner treats both rails alike. A settle call that fails
after the request may have reached the network is UNKNOWN, never retried blindly.
"""
import base64
import json
import math
from decimal import Decimal

import httpx
from stellar_sdk import Account, Address, Asset, Keypair, SorobanServer, TransactionBuilder, scval
from stellar_sdk import xdr as stellar_xdr
from stellar_sdk.auth import authorize_entry

from ..config import Settings
from .executor import ExecResult, ExecutorUnavailable

X402_VERSION = 2
DECIMALS = 7  # USDC on Stellar
LEDGER_SECONDS = 5  # testnet closes a ledger about every 5 seconds
# Placeholder transaction source. The facilitator rebuilds the transaction with its own source account, and the
# payer's authority comes from the signed authorization entry, so no real account is needed here.
NULL_ACCOUNT = "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF"


def usdc_contract_id(settings: Settings) -> str:
    """The Stellar Asset Contract (SEP-41) address of the configured USDC, derived rather than hard-coded."""
    return Asset("USDC", settings.stellar_usdc_issuer).contract_id(settings.stellar_network_passphrase)


def to_base_units(amount: str) -> str:
    """'0.10' -> '1000000'. Rejects anything that is not an exact whole number of base units."""
    value = Decimal(amount) * (10 ** DECIMALS)
    if value != value.to_integral_value() or value <= 0:
        raise ValueError("amount is not a positive number of base units")
    return str(int(value))


def build_requirements(settings: Settings, recipient: str, amount: str) -> dict:
    """Payment requirements for one exact-scheme payment, shaped like the x402 `accepts[]` entry."""
    return {
        "scheme": "exact",
        "network": settings.x402_network,
        "asset": usdc_contract_id(settings),
        "amount": to_base_units(amount),
        "payTo": recipient,
        "maxTimeoutSeconds": settings.x402_max_timeout_s,
        "extra": {"areFeesSponsored": True},
    }


def encode_header(obj: dict) -> str:
    """Header encoding used by x402: base64 of the JSON text."""
    return base64.b64encode(json.dumps(obj, separators=(",", ":")).encode()).decode()


def decode_header(value: str) -> dict:
    return json.loads(base64.b64decode(value))


class X402Buyer:
    """Creates the signed payment payload. Holds the buyer key; nothing else in the app does."""

    def __init__(self, settings: Settings, server_factory=SorobanServer):
        if not settings.x402_buyer_secret:
            raise ExecutorUnavailable("X402_BUYER_SECRET is not set")
        self._kp = Keypair.from_secret(settings.x402_buyer_secret)
        self._settings = settings
        self._server_factory = server_factory

    @property
    def address(self) -> str:
        return self._kp.public_key

    def create_payload(self, requirements: dict) -> dict:
        s = self._settings
        server = self._server_factory(s.x402_rpc_url)
        passphrase = s.stellar_network_passphrase
        builder = TransactionBuilder(Account(NULL_ACCOUNT, 0), passphrase, base_fee=100)
        builder.append_invoke_contract_function_op(
            requirements["asset"], "transfer",
            [scval.to_address(self._kp.public_key), scval.to_address(requirements["payTo"]),
             scval.to_int128(int(requirements["amount"]))])
        tx = builder.set_timeout(300).build()
        # Legacy address credentials (use_upgraded_auth=False) are understood by every facilitator.
        prepared = server.prepare_transaction(tx, use_upgraded_auth=False)

        entries = prepared.transaction.operations[0].auth
        mine = [i for i, e in enumerate(entries) if self._is_mine(e)]
        others = [e for i, e in enumerate(entries) if i not in mine and self._needs_signature(e)]
        if len(mine) != 1 or others:
            raise RuntimeError("unexpected authorization entries for the transfer")

        latest = server.get_latest_ledger().sequence
        valid_until = latest + math.ceil(requirements["maxTimeoutSeconds"] / LEDGER_SECONDS)
        entries[mine[0]] = authorize_entry(entries[mine[0]], self._kp, valid_until, passphrase)

        # Simulate again with the signed entry in place (the reference client does the same); the signed entries
        # are kept and only the resource footprint and fee are refreshed.
        final = server.prepare_transaction(prepared, use_upgraded_auth=False)
        if any(self._needs_signature(e) for e in final.transaction.operations[0].auth):
            raise RuntimeError("authorization entries are still unsigned")
        return {"x402Version": X402_VERSION, "accepted": requirements, "payload": {"transaction": final.to_xdr()}}

    def _is_mine(self, entry: stellar_xdr.SorobanAuthorizationEntry) -> bool:
        creds = entry.credentials
        if creds.type != stellar_xdr.SorobanCredentialsType.SOROBAN_CREDENTIALS_ADDRESS:
            return False
        return Address.from_xdr_sc_address(creds.address.address).address == self._kp.public_key

    @staticmethod
    def _needs_signature(entry: stellar_xdr.SorobanAuthorizationEntry) -> bool:
        creds = entry.credentials
        if creds.type != stellar_xdr.SorobanCredentialsType.SOROBAN_CREDENTIALS_ADDRESS:
            return False
        return creds.address.signature.type == stellar_xdr.SCValType.SCV_VOID


class FacilitatorError(Exception):
    pass


class Facilitator:
    """Thin client for a facilitator's /verify and /settle (Bearer API key)."""

    def __init__(self, settings: Settings, client: httpx.Client | None = None):
        if not settings.x402_facilitator_api_key:
            raise ExecutorUnavailable("X402_FACILITATOR_API_KEY is not set")
        self._base = settings.x402_facilitator_url.rstrip("/")
        self._headers = {"Authorization": f"Bearer {settings.x402_facilitator_api_key}"}
        self._client = client or httpx.Client(timeout=settings.x402_http_timeout_s)

    def _post(self, route: str, payload: dict, requirements: dict) -> dict:
        body = {"x402Version": X402_VERSION, "paymentPayload": payload, "paymentRequirements": requirements}
        r = self._client.post(f"{self._base}/{route}", json=body, headers=self._headers)
        if r.status_code >= 500:
            raise FacilitatorError(f"facilitator error {r.status_code}")
        try:
            data = r.json()
        except ValueError:
            raise FacilitatorError("facilitator returned a non-JSON response")
        if not isinstance(data, dict):
            raise FacilitatorError("facilitator returned an unexpected response")
        return data

    def verify(self, payload: dict, requirements: dict) -> dict:
        return self._post("verify", payload, requirements)

    def settle(self, payload: dict, requirements: dict) -> dict:
        return self._post("settle", payload, requirements)


class X402Rail:
    """Pays one already-authorized payment over x402. Same call shape as the classic executor's `execute`."""

    def __init__(self, settings: Settings, buyer: X402Buyer | None = None, facilitator: Facilitator | None = None):
        self._settings = settings
        self._buyer = buyer or X402Buyer(settings)
        self._facilitator = facilitator or Facilitator(settings)

    def execute(self, *, request_id: str, recipient: str, amount: str, asset: str,
                policy_cosign: bool = False) -> ExecResult:
        if asset != "USDC":
            return ExecResult("FAILED", error=f"asset {asset} is not supported by the x402 rail")
        try:
            requirements = build_requirements(self._settings, recipient, amount)
            payload = self._buyer.create_payload(requirements)
        except Exception as exc:  # nothing has been sent yet
            return ExecResult("FAILED", error=f"could not prepare the x402 payment ({type(exc).__name__})")
        try:
            verdict = self._facilitator.verify(payload, requirements)
        except Exception:
            return ExecResult("FAILED", error="facilitator unreachable while verifying; nothing was sent")
        if not verdict.get("isValid"):
            return ExecResult("FAILED", error=f"facilitator rejected the payment: "
                                              f"{verdict.get('invalidReason') or 'invalid'}")
        try:
            settled = self._facilitator.settle(payload, requirements)
        except Exception:
            # The request may have reached the network: never retry blindly.
            return ExecResult("UNKNOWN", error="settlement result unknown; reconcile on-chain, do not retry blindly")
        if settled.get("success") and settled.get("transaction"):
            return ExecResult("CONFIRMED", tx_hash=settled["transaction"])
        return ExecResult("FAILED", tx_hash=settled.get("transaction") or None,
                          error=f"settlement failed: {settled.get('errorReason') or 'unknown reason'}")


class UnconfiguredX402:
    def __init__(self, reason: str = "x402 is not configured on this server"):
        self._reason = reason

    def execute(self, **_kwargs) -> ExecResult:
        raise ExecutorUnavailable(self._reason)


def get_x402(settings: Settings):
    if not settings.x402_buyer_secret or not settings.x402_facilitator_api_key:
        return UnconfiguredX402()
    if settings.stellar_network_passphrase != "Test SDF Network ; September 2015":
        return UnconfiguredX402("Only the Stellar testnet is allowed")
    try:
        return X402Rail(settings)
    except ExecutorUnavailable as exc:
        return UnconfiguredX402(str(exc))
    except Exception:  # e.g. malformed secret; never echo it
        return UnconfiguredX402("X402_BUYER_SECRET is invalid")
