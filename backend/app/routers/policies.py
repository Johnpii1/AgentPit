from decimal import Decimal

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..auth import can_see, optional_user, require_user, visible
from ..db import get_db
from ..errors import ApiError
from ..models import Policy, User, new_id
from ..ratelimit import rate_limit
from ..schemas import PolicyIn, PolicyOut
from ..services.seed import PROJECT_ID
from .common import policy_out

router = APIRouter(prefix="/api/policies", tags=["policies"])


@router.get("", response_model=list[PolicyOut])
def list_policies(db: Session = Depends(get_db), user: User | None = Depends(optional_user)):
    return [policy_out(p) for p in db.scalars(select(Policy).where(visible(Policy, user)).order_by(Policy.created_at))]


@router.post("", response_model=PolicyOut, status_code=201,
             dependencies=[Depends(rate_limit("writes", "rate_limit_writes_per_hour"))])
def create_policy(body: PolicyIn, db: Session = Depends(get_db), user: User = Depends(require_user)):
    p = Policy(id=new_id("pol"), project_id=PROJECT_ID, key=new_id("pk"), version=1, name=body.name,
               allowed_assets=body.allowed_assets, per_payment_limit=Decimal(body.per_payment_limit),
               run_budget=Decimal(body.run_budget), allowed_recipients=body.allowed_recipients,
               approval_threshold=Decimal(body.approval_threshold) if body.approval_threshold else None,
               owner_id=user.id)
    db.add(p)
    db.commit()
    return policy_out(p)


@router.get("/{policy_id}", response_model=PolicyOut)
def get_policy(policy_id: str, db: Session = Depends(get_db)):
    p = db.get(Policy, policy_id)
    if p is None:
        raise ApiError(404, "POLICY_NOT_FOUND", "Policy not found")
    return policy_out(p)


@router.post("/{policy_id}/versions", response_model=PolicyOut, status_code=201,
             dependencies=[Depends(rate_limit("writes", "rate_limit_writes_per_hour"))])
def new_version(policy_id: str, body: PolicyIn, db: Session = Depends(get_db), user: User = Depends(require_user)):
    """Policies are immutable: changing a rule creates version N+1 under the same key."""
    old = db.get(Policy, policy_id)
    if old is None or not can_see(old, user):
        raise ApiError(404, "POLICY_NOT_FOUND", "Policy not found")
    latest = db.scalar(select(func.max(Policy.version)).where(Policy.key == old.key)) or old.version
    p = Policy(id=new_id("pol"), project_id=old.project_id, key=old.key, version=latest + 1, name=body.name,
               allowed_assets=body.allowed_assets, per_payment_limit=Decimal(body.per_payment_limit),
               run_budget=Decimal(body.run_budget), allowed_recipients=body.allowed_recipients,
               approval_threshold=Decimal(body.approval_threshold) if body.approval_threshold else None,
               owner_id=user.id)
    db.add(p)
    db.commit()
    return policy_out(p)


