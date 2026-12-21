"""Sign-in: stateless session tokens and the dependencies that read them.

A session token is `base64url(json payload) + "." + hex(HMAC-SHA256)`. It carries only the user id and an
expiry, so nothing about sessions is stored. AUTH_SECRET signs the tokens (and derives the SEP-10 server key);
when it is empty a random per-process secret is used, so sessions end when the API restarts.

Signing in proves who the caller is and nothing more. It never gives the app access to funds or keys:
payments are always signed by the server-side testnet executor."""
import base64
import hashlib
import hmac
import json
import secrets
import time
from functools import lru_cache

from fastapi import Depends, Request
from sqlalchemy import or_
from sqlalchemy.orm import Session

from .config import get_settings
from .db import get_db
from .errors import ApiError
from .models import User


@lru_cache
def _process_secret() -> str:
    return secrets.token_hex(32)


def auth_secret() -> str:
    return get_settings().auth_secret or _process_secret()


def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def _unb64(text: str) -> bytes:
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))


def _sign(body: str) -> str:
    return hmac.new(auth_secret().encode(), body.encode(), hashlib.sha256).hexdigest()


def issue_token(user_id: str) -> tuple[str, int]:
    """Returns (token, expires_at as a unix timestamp)."""
    exp = int(time.time() + get_settings().auth_session_hours * 3600)
    body = _b64(json.dumps({"sub": user_id, "exp": exp}, separators=(",", ":")).encode())
    return f"{body}.{_sign(body)}", exp


def read_token(token: str | None) -> str | None:
    """The user id inside a valid, unexpired token, else None."""
    if not token or token.count(".") != 1:
        return None
    body, sig = token.split(".")
    if not hmac.compare_digest(_sign(body), sig):
        return None
    try:
        payload = json.loads(_unb64(body))
    except (ValueError, TypeError):
        return None
    if not isinstance(payload, dict) or int(payload.get("exp", 0)) < time.time():
        return None
    sub = payload.get("sub")
    return sub if isinstance(sub, str) else None


def _bearer(request: Request) -> str | None:
    header = request.headers.get("authorization", "")
    scheme, _, value = header.partition(" ")
    return value.strip() if scheme.lower() == "bearer" and value.strip() else None


def optional_user(request: Request, db: Session = Depends(get_db)) -> User | None:
    uid = read_token(_bearer(request))
    return db.get(User, uid) if uid else None


def require_user(user: User | None = Depends(optional_user)) -> User:
    if user is None:
        raise ApiError(401, "AUTH_REQUIRED", "Sign in to do this",
                       headers={"WWW-Authenticate": "Bearer"})
    return user


def visible(model, user: User | None):
    """SQL filter: shared demo rows (no owner) plus the caller's own rows."""
    if user is None:
        return model.owner_id.is_(None)
    return or_(model.owner_id.is_(None), model.owner_id == user.id)


def can_see(row, user: User | None) -> bool:
    return row.owner_id is None or (user is not None and row.owner_id == user.id)
