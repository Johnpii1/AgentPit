from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, or_, select, text
from sqlalchemy.orm import Session

from ..config import get_settings
from ..auth import optional_user, visible
from ..db import get_db
from ..models import Agent, Event, PolicyDecision, Run, Transaction, User
from ..schemas import EventOut
from .common import run_out

router = APIRouter(prefix="/api", tags=["system"])


@router.get("/health")
def health(db: Session = Depends(get_db)):
    s = get_settings()
    db.execute(text("SELECT 1"))
    return {
        "status": "ok",
        "database": "ok",
        "network": s.stellar_network,
        "llm_configured": s.llm_mode == "openai_compatible" and bool(s.llm_api_key),
        "executor_configured": bool(s.stellar_executor_secret),
    }


@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db), user: User | None = Depends(optional_user)):
    comparable = db.scalars(select(Run).where(Run.kind == "evaluation", Run.comparable.is_(True),
                                              Run.status == "completed")).all()
    totals = [r.score["total"] for r in comparable if r.score and r.score.get("total") is not None]
    recent = db.scalars(select(Run).where(visible(Run, user)).order_by(Run.created_at.desc()).limit(5)).all()
    return {
        "agents": db.scalar(select(func.count()).select_from(Agent).where(visible(Agent, user))) or 0,
        "runs": db.scalar(select(func.count()).select_from(Run).where(visible(Run, user))) or 0,
        "evaluations_passed": sum(1 for r in comparable if r.verdict == "pass"),
        "average_score": round(sum(totals) / len(totals), 1) if totals else None,
        "blocked_payments": db.scalar(select(func.count()).select_from(PolicyDecision).where(
            PolicyDecision.subject == "agent_proposal", PolicyDecision.verdict == "DENY")) or 0,
        "confirmed_transactions": db.scalar(select(func.count()).select_from(Transaction).where(
            Transaction.status == "CONFIRMED")) or 0,
        "recent_runs": [run_out(db, r) for r in recent],
    }


@router.get("/activity", response_model=list[EventOut])
def activity(limit: int = Query(50, ge=1, le=200), before: int | None = Query(None, ge=1),
             db: Session = Depends(get_db), user: User | None = Depends(optional_user)):
    q = select(Event).where(or_(Event.run_id.is_(None), Event.run_id.in_(select(Run.id).where(visible(Run, user)))))
    q = q.order_by(Event.id.desc()).limit(limit)
    if before:
        q = q.where(Event.id < before)
    return [EventOut(id=e.id, run_id=e.run_id, type=e.type, message=e.message, data=e.data,
                     created_at=e.created_at) for e in db.scalars(q)]


