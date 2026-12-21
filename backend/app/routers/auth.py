from datetime import datetime

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..auth import issue_token, require_user
from ..config import get_settings
from ..db import get_db
from ..errors import ApiError
from ..models import User, new_id
from ..ratelimit import rate_limit
from ..services.wallet_auth import make_challenge, valid_account, verify_signed_challenge

router = APIRouter(prefix="/api/auth", tags=["auth"])
_LIMIT = [Depends(rate_limit("auth", "rate_limit_auth_per_hour"))]


class UserOut(BaseModel):
    id: str
    kind: str
    public_key: str | None
    created_at: datetime


class Session_(BaseModel):
    token: str
    expires_at: int
    user: UserOut


class ChallengeIn(BaseModel):
    account: str = Field(min_length=56, max_length=56, description="Your Stellar public key (G...)")


class VerifyIn(BaseModel):
    transaction: str = Field(min_length=20, max_length=20000, description="The challenge, signed by your wallet (XDR)")


def _user_out(u: User) -> UserOut:
    return UserOut(id=u.id, kind=u.kind, public_key=u.public_key, created_at=u.created_at)


def _session(u: User) -> Session_:
    token, exp = issue_token(u.id)
    return Session_(token=token, expires_at=exp, user=_user_out(u))


@router.post("/challenge", dependencies=_LIMIT)
def challenge(body: ChallengeIn):
    """Step 1 of wallet sign-in. Sign the returned transaction in your wallet. It is never sent to the network."""
    if not valid_account(body.account):
        raise ApiError(422, "INVALID_ACCOUNT", "That is not a valid Stellar public key")
    s = get_settings()
    return {"transaction": make_challenge(body.account, s), "network_passphrase": s.stellar_network_passphrase}


@router.post("/verify", response_model=Session_, dependencies=_LIMIT)
def verify(body: VerifyIn, db: Session = Depends(get_db)):
    """Step 2: send the signed challenge back. A valid signature proves you control the address."""
    try:
        account = verify_signed_challenge(body.transaction, get_settings())
    except ValueError as exc:
        raise ApiError(401, "CHALLENGE_INVALID", str(exc))
    user = db.scalars(select(User).where(User.public_key == account)).first()
    if user is None:
        user = User(id=new_id("usr"), kind="wallet", public_key=account)
        db.add(user)
        db.commit()
    return _session(user)


@router.post("/guest", response_model=Session_, status_code=201, dependencies=_LIMIT)
def guest(db: Session = Depends(get_db)):
    """A throwaway private workspace, tied to this browser. Use a wallet to keep one across devices."""
    user = User(id=new_id("usr"), kind="guest", public_key=None)
    db.add(user)
    db.commit()
    return _session(user)


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(require_user)):
    return _user_out(user)
