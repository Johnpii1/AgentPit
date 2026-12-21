"""SEP-10 Stellar web authentication: the server hands out a challenge transaction, the wallet signs it with the
account's key, and a valid signature proves the caller controls that address. The challenge is never submitted
to the network (its sequence number is 0), so signing it costs nothing and moves nothing."""
import hashlib
import threading
import time

from stellar_sdk import Keypair
from stellar_sdk.sep.exceptions import (
    InvalidSep10ChallengeError,
)
from stellar_sdk.sep.stellar_web_authentication import (
    build_challenge_transaction,
    read_challenge_transaction,
    verify_challenge_transaction_signed_by_client_master_key,
)

from ..auth import auth_secret
from ..config import Settings

CHALLENGE_TTL_S = 300


def server_keypair() -> Keypair:
    """A signing key derived from AUTH_SECRET. It holds no funds and exists only to sign challenges."""
    seed = hashlib.sha256(b"agentpit-sep10:" + auth_secret().encode()).digest()
    return Keypair.from_raw_ed25519_seed(seed)


def valid_account(account: str) -> bool:
    try:
        Keypair.from_public_key(account)
        return True
    except Exception:
        return False


def make_challenge(account: str, settings: Settings) -> str:
    return build_challenge_transaction(
        server_secret=server_keypair().secret,
        client_account_id=account,
        home_domain=settings.auth_domain,
        web_auth_domain=settings.auth_domain,
        network_passphrase=settings.stellar_network_passphrase,
        timeout=CHALLENGE_TTL_S,
    )


_used: dict[str, float] = {}
_lock = threading.Lock()


def _consume(tx_hash: str) -> bool:
    """A signed challenge works once. Returns False when it was already used."""
    now = time.time()
    with _lock:
        for k in [k for k, exp in _used.items() if exp < now]:
            del _used[k]
        if tx_hash in _used:
            return False
        _used[tx_hash] = now + CHALLENGE_TTL_S + 60
        return True


def verify_signed_challenge(xdr: str, settings: Settings) -> str:
    """Returns the proven account id, or raises ValueError with a short reason."""
    server = server_keypair().public_key
    try:
        parsed = read_challenge_transaction(
            challenge_transaction=xdr, server_account_id=server, home_domains=settings.auth_domain,
            web_auth_domain=settings.auth_domain, network_passphrase=settings.stellar_network_passphrase)
        verify_challenge_transaction_signed_by_client_master_key(
            challenge_transaction=xdr, server_account_id=server, home_domains=settings.auth_domain,
            web_auth_domain=settings.auth_domain, network_passphrase=settings.stellar_network_passphrase)
    except InvalidSep10ChallengeError as exc:
        raise ValueError(str(exc)) from exc
    except Exception as exc:  # malformed XDR and the like
        raise ValueError("The signed challenge could not be read") from exc
    if not _consume(parsed.transaction.hash_hex()):
        raise ValueError("This challenge was already used. Request a new one.")
    return parsed.client_account_id
