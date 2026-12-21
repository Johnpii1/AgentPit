from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from ..auth import optional_user, require_user
from ..db import get_db
from ..errors import ApiError
from ..models import Approval, Run, User, utcnow
from ..ratelimit import rate_limit
from .common import approval_dict

router = APIRouter(prefix="/api/approvals", tags=["approvals"])


@router.get("")
def list_approvals(status: str | None = None, run_id: str | None = None, limit: int = Query(50, ge=1, le=200),
                   db: Session = Depends(get_db), user: User | None = Depends(optional_user)):
    """Approvals on runs you started. Signed-out callers see none."""
    if user is None:
        return []
    q = (select(Approval).join(Run, Run.id == Approval.run_id).where(Run.owner_id == user.id)
         .order_by(Approval.created_at.desc()).limit(limit))
    if status:
        q = q.where(Approval.status == status)
    if run_id:
        q = q.where(Approval.run_id == run_id)
    return [approval_dict(a) for a in db.scalars(q)]


def _decide(approval_id: str, status: str, db: Session, user: User) -> dict:
    a = db.get(Approval, approval_id)
    run = db.get(Run, a.run_id) if a else None
    if a is None or run is None or run.owner_id != user.id:
        # Someone else's approval looks exactly like one that does not exist.
        raise ApiError(404, "APPROVAL_NOT_FOUND", "Approval not found")
    res = db.execute(update(Approval).where(Approval.id == approval_id, Approval.status == "pending")
                     .values(status=status, decided_at=utcnow()))
    db.commit()
    if not res.rowcount:
        db.refresh(a)
        raise ApiError(409, "APPROVAL_ALREADY_DECIDED", f"This approval is already {a.status}",
                       {"status": a.status})
    db.refresh(a)
    return approval_dict(a)


_WRITES = [Depends(rate_limit("writes", "rate_limit_writes_per_hour"))]


@router.post("/{approval_id}/approve", dependencies=_WRITES)
def approve(approval_id: str, db: Session = Depends(get_db), user: User = Depends(require_user)):
    return _decide(approval_id, "approved", db, user)


@router.post("/{approval_id}/deny", dependencies=_WRITES)
def deny(approval_id: str, db: Session = Depends(get_db), user: User = Depends(require_user)):
    return _decide(approval_id, "denied", db, user)
