"""Payment executor. Signs and submits Stellar TESTNET payments; the LLM/agent never touches keys.

Safety properties:
- The transaction hash is computed BEFORE submitting, so a timeout never loses the evidence.
- An ambiguous result (timeout / connection error) is reconciled by hash; if it still cannot be
  determined the result is UNKNOWN and the caller must never retry it blindly.
- A hash memo derived from request_id lets us find a payment later even if our database lost it.
- Only the testnet passphrase is accepted. One lock serialises sequence numbers for the executor account.
"""
import hashlib
import threading
import time
from dataclasses import dataclass
from typing import Callable, Protocol

from stellar_sdk import Asset, Keypair, Network, Server, TransactionBuilder
from stellar_sdk.client.requests_client import RequestsClient
from stellar_sdk.exceptions import BadRequestError, BaseHorizonError, NotFoundError

from ..config import Settings

_SEQUENCE_LOCK = threading.Lock()


class ExecutorUnavailable(Exception):
    pass


@dataclass
class ExecResult:
    status: str  # CONFIRMED | FAILED | UNKNOWN
    tx_hash: str | None = None
    ledger: int | None = None
    error: str | None = None


class Executor(Protocol):
    def execute(self, *, request_id: str, recipient: str, amount: str, asset: str,
                policy_cosign: bool = False) -> ExecResult: ...


class UnconfiguredExecutor:
    def execute(self, *, request_id: str, recipient: str, amount: str, asset: str,
                policy_cosign: bool = False) -> ExecResult:
        raise ExecutorUnavailable("No Stellar executor is configured on this server")


def request_memo(request_id: str) -> bytes:
    return hashlib.sha256(request_id.encode()).digest()


def _codes(exc: BaseHorizonError) -> str:
    extras = getattr(exc, "extras", None) or {}
    rc = extras.get("result_codes") or {}
    return f"{rc.get('transaction', '')} {','.join(rc.get('operations') or [])}".strip() or str(exc.title)


class StellarExecutor:
    def __init__(self, settings: Settings, server: Server | None = None,
                 sleep: Callable[[float], None] = time.sleep):
        if settings.stellar_network_passphrase != Network.TESTNET_NETWORK_PASSPHRASE:
            raise ExecutorUnavailable("Only the Stellar testnet is allowed")
        if not settings.stellar_executor_secret:
            raise ExecutorUnavailable("STELLAR_EXECUTOR_SECRET is not set")
        self._kp = Keypair.from_secret(settings.stellar_executor_secret)
        # Held separately from the executor key and used only when the caller passes policy_cosign=True.
        self._cosigner = (Keypair.from_secret(settings.stellar_policy_signer_secret)
                          if settings.stellar_policy_signer_secret else None)
        self._passphrase = settings.stellar_network_passphrase
        self._usdc = Asset("USDC", settings.stellar_usdc_issuer)
        self._server = server or Server(settings.stellar_horizon_url,
                                        client=RequestsClient(request_timeout=15, post_timeout=40, num_retries=2))
        self._sleep = sleep

    def _lookup(self, tx_hash: str) -> ExecResult | None:
        """Return a definitive result if Horizon knows the transaction, else None."""
        for attempt in range(3):
            try:
                tx = self._server.transactions().transaction(tx_hash).call()
                ok = bool(tx.get("successful"))
                return ExecResult("CONFIRMED" if ok else "FAILED", tx_hash, tx.get("ledger"),
                                  None if ok else "transaction failed on-chain")
            except NotFoundError:
                pass
            except Exception:  # network trouble: try again, then give up as unknown
                pass
            if attempt < 2:
                self._sleep(3)
        return None

    def _send(self, add_ops, cosign: bool = False) -> ExecResult:
        """Build, sign and submit one transaction. `add_ops(builder)` adds the operations and memo.
        With `cosign`, the policy signer also signs (only if one is configured)."""
        tx_hash: str | None = None
        try:
            with _SEQUENCE_LOCK:
                account = self._server.load_account(self._kp.public_key)
                builder = TransactionBuilder(account, self._passphrase, base_fee=100)
                tx = add_ops(builder).set_timeout(60).build()
                tx.sign(self._kp)
                if cosign and self._cosigner is not None:
                    tx.sign(self._cosigner)
                tx_hash = tx.hash_hex()  # known before submission
                res = self._server.submit_transaction(tx)
        except BadRequestError as exc:
            # Horizon rejected it (bad sequence, underfunded, no trustline...): definitively not applied.
            return ExecResult("FAILED", tx_hash, error=_codes(exc))
        except Exception:
            if tx_hash is None:
                return ExecResult("FAILED", error="could not prepare the transaction (Stellar unreachable or bad account)")
            # Timeout / 5xx / connection error after signing: we may or may not have been applied.
            return self._lookup(tx_hash) or ExecResult(
                "UNKNOWN", tx_hash, error="submission result unknown; reconcile by hash, do not retry blindly")
        ok = res.get("successful", True)
        return ExecResult("CONFIRMED" if ok else "FAILED", res.get("hash", tx_hash), res.get("ledger"),
                          None if ok else "transaction failed on-chain")

    def execute(self, *, request_id: str, recipient: str, amount: str, asset: str,
                policy_cosign: bool = False) -> ExecResult:
        if asset != "USDC":
            return ExecResult("FAILED", error=f"asset {asset} is not supported by the executor")
        return self._send(lambda b: b.append_payment_op(destination=recipient, asset=self._usdc, amount=amount)
                          .add_hash_memo(request_memo(request_id)), cosign=policy_cosign)

    def anchor(self, digest: bytes) -> ExecResult:
        """Anchor a 32-byte digest on-chain: a no-op bump_sequence op carrying the digest as the transaction memo."""
        if len(digest) != 32:
            return ExecResult("FAILED", error="digest must be 32 bytes")
        return self._send(lambda b: b.append_bump_sequence_op(bump_to=0).add_hash_memo(digest))


class _BrokenExecutor:
    def __init__(self, reason: str):
        self._reason = reason

    def execute(self, *, request_id: str, recipient: str, amount: str, asset: str,
                policy_cosign: bool = False) -> ExecResult:
        raise ExecutorUnavailable(self._reason)


def get_executor(settings: Settings) -> Executor:
    if not settings.stellar_executor_secret:
        return UnconfiguredExecutor()
    try:
        return StellarExecutor(settings)
    except ExecutorUnavailable as exc:
        return _BrokenExecutor(str(exc))
    except Exception:  # e.g. malformed secret; never echo the secret
        return _BrokenExecutor("STELLAR_EXECUTOR_SECRET is invalid")


