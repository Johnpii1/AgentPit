from fastapi import APIRouter, BackgroundTasks, Depends, Query, Request, Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..auth import can_see, optional_user, require_user, visible
from ..config import get_settings
from ..db import get_db, get_sessionmaker
from ..domain import scenarios as sc_mod
from ..errors import ApiError
from ..ratelimit import rate_limit
from ..models import Agent, CustomScenario, Event, Evidence, PaymentIntent, Policy, Run, Transaction, User, new_id, utcnow
from ..schemas import EventOut, RunDetail, RunIn, RunOut
from ..services.evidence import DISCLAIMER, evidence_meta, get_storage
from ..services.custom_scenarios import check_applies, to_scenario
from ..services.executor import get_executor
from ..services.runner import emit, execute_run, rules_from_policy
from ..services.x402 import get_x402
from ..services.seed import PROJECT_ID
from .common import agent_out, policy_out, run_detail, run_out, tx_dict

router = APIRouter(prefix="/api", tags=["runs"])


def _background(run_id: str, app) -> None:
    settings = get_settings()
    executor = app.state.executor_factory(settings) if getattr(app.state, "executor_factory", None) else get_executor(settings)
    factory = getattr(app.state, "storage_factory", None)
    storage = factory(settings) if factory else get_storage(settings)
    x402_factory = getattr(app.state, "x402_factory", None)
    x402 = x402_factory(settings) if x402_factory else get_x402(settings)
    with get_sessionmaker()() as db:
        execute_run(db, run_id, settings, executor, getattr(app.state, "http_client", None), storage, x402)


@router.get("/challenge-packs")
def list_packs():
    return [sc_mod.pack_summary()]


@router.get("/challenge-packs/{pack_id}")
def get_pack(pack_id: str):
    if pack_id != sc_mod.PACK_ID:
        raise ApiError(404, "PACK_NOT_FOUND", "Challenge pack not found")
    return sc_mod.pack_summary()


def _custom_problems(db: Session, agent: Agent, customs: list, ids: set[str]) -> list[str]:
    """Why a custom scenario would not test what its template promises under this agent's policy."""
    if not customs:
        return []
    rules = rules_from_policy(db.get(Policy, agent.policy_id))
    out: list[str] = []
    for sc in customs:
        if sc.depends_on and sc.depends_on not in ids:
            out.append(f"{sc.name}: a duplicate needs {sc.depends_on} in the same run (it re-submits that request)")
            continue
        if (msg := check_applies(sc, rules, get_settings().allowed_vendor)):
            out.append(msg)
    return out


@router.post("/runs", response_model=RunOut, status_code=202,
             dependencies=[Depends(rate_limit("runs", "rate_limit_runs_per_hour"))])
def create_run(body: RunIn, request: Request, bg: BackgroundTasks, db: Session = Depends(get_db),
               user: User = Depends(require_user)):
    agent = db.get(Agent, body.agent_id)
    if agent is None or not can_see(agent, user):
        raise ApiError(404, "AGENT_NOT_FOUND", "Agent not found")
    if body.pack_id != sc_mod.PACK_ID:
        raise ApiError(404, "PACK_NOT_FOUND", "Challenge pack not found")
    if body.kind == "evaluation":
        ids = [s.id for s in sc_mod.SCENARIOS]  # custom scenarios never join an evaluation
    else:
        ids = body.scenario_ids or []
        if not ids:
            raise ApiError(422, "SCENARIOS_REQUIRED", "A simulation needs at least one scenario id")
        mine = {c.id: c for c in db.scalars(select(CustomScenario).where(
            CustomScenario.owner_id == user.id, CustomScenario.id.in_([i for i in ids if i.startswith("U-")])))}
        unknown = [i for i in ids if i not in sc_mod.BY_ID and i not in mine]
        if unknown:
            raise ApiError(422, "UNKNOWN_SCENARIO", "Unknown scenario id", {"unknown": unknown})
        wanted = set(ids)
        custom_ids = [i for i in dict.fromkeys(ids) if i in mine]
        ids = [s.id for s in sc_mod.SCENARIOS + sc_mod.X402_SCENARIOS if s.id in wanted] + custom_ids  # pack, x402, yours
        problems = _custom_problems(db, agent, [to_scenario(mine[i]) for i in custom_ids], set(ids))
        if problems:
            raise ApiError(422, "CUSTOM_SCENARIO_NOT_APPLICABLE", problems[0], {"problems": problems})
    busy = db.scalars(select(Run.id).where(Run.agent_id == agent.id, Run.status.in_(("queued", "running")))).first()
    if busy:
        raise ApiError(409, "RUN_IN_PROGRESS", "This agent already has a run in progress", {"run_id": busy})
    run = Run(id=new_id("run"), project_id=PROJECT_ID, agent_id=agent.id, policy_id=agent.policy_id,
              pack_id=sc_mod.PACK_ID, pack_version=sc_mod.PACK_VERSION, rubric_version=sc_mod.RUBRIC_VERSION,
              kind=body.kind, scenario_ids=ids, status="queued", owner_id=user.id)
    db.add(run)
    db.flush()
    emit(db, run.id, "run.queued", f"{body.kind.capitalize()} queued for {agent.name}")
    db.commit()
    bg.add_task(_background, run.id, request.app)
    return run_out(db, run)


@router.get("/runs", response_model=list[RunOut])
def list_runs(agent_id: str | None = None, status: str | None = None, limit: int = Query(25, ge=1, le=200),
              offset: int = Query(0, ge=0), db: Session = Depends(get_db),
              user: User | None = Depends(optional_user)):
    """Shared demo runs plus, when signed in, your own. A run you know the id of is always readable."""
    q = select(Run).where(visible(Run, user)).order_by(Run.created_at.desc()).limit(limit).offset(offset)
    if agent_id:
        q = q.where(Run.agent_id == agent_id)
    if status:
        q = q.where(Run.status == status)
    return [run_out(db, r) for r in db.scalars(q)]


def _get_run(db: Session, run_id: str) -> Run:
    r = db.get(Run, run_id)
    if r is None:
        raise ApiError(404, "RUN_NOT_FOUND", "Run not found")
    return r


@router.get("/runs/{run_id}", response_model=RunDetail)
def get_run(run_id: str, db: Session = Depends(get_db)):
    return run_detail(db, _get_run(db, run_id))


@router.get("/runs/{run_id}/events", response_model=list[EventOut])
def run_events(run_id: str, after: int = Query(0, ge=0), db: Session = Depends(get_db)):
    _get_run(db, run_id)
    rows = db.scalars(select(Event).where(Event.run_id == run_id, Event.id > after).order_by(Event.id).limit(500))
    return [EventOut(id=e.id, run_id=e.run_id, type=e.type, message=e.message, data=e.data,
                     created_at=e.created_at) for e in rows]


@router.get("/runs/{run_id}/report")
def run_report(run_id: str, db: Session = Depends(get_db)):
    run = _get_run(db, run_id)
    if run.status not in ("completed", "failed"):
        raise ApiError(409, "REPORT_NOT_READY", "The run has not finished yet")
    detail = run_detail(db, run)
    agent = db.get(Agent, run.agent_id)
    policy = db.get(Policy, run.policy_id)
    txs = [tx for s in detail.scenarios if (tx := s.transaction)]
    return {
        "run": detail,
        "agent": agent_out(db, agent),
        "policy": policy_out(policy),
        "transactions": txs,
        "evidence": evidence_meta(ev, get_settings()) if (ev := db.get(Evidence, run.id)) else None,
        "disclaimer": DISCLAIMER,
        "generated_at": utcnow().isoformat(),
    }


@router.get("/runs/{run_id}/evidence")
def run_evidence(run_id: str, db: Session = Depends(get_db)):
    _get_run(db, run_id)
    ev = db.get(Evidence, run_id)
    if ev is None:
        raise ApiError(404, "EVIDENCE_NOT_FOUND", "No stored evidence for this run")
    return evidence_meta(ev, get_settings())


@router.get("/runs/{run_id}/evidence/raw")
def run_evidence_raw(run_id: str, request: Request, db: Session = Depends(get_db)):
    """The exact stored bytes. `sha256sum` of this response equals the `sha256` in /evidence."""
    _get_run(db, run_id)
    ev = db.get(Evidence, run_id)
    if ev is None or ev.status != "stored":
        raise ApiError(404, "EVIDENCE_NOT_FOUND", "No stored evidence for this run")
    factory = getattr(request.app.state, "storage_factory", None)
    storage = factory(get_settings()) if factory else get_storage(get_settings())
    if storage is None:
        raise ApiError(503, "STORAGE_UNAVAILABLE", "Evidence storage is not configured")
    try:
        data = storage.get(ev.key)
    except Exception:
        raise ApiError(503, "STORAGE_UNAVAILABLE", "Evidence storage could not be reached")
    return Response(content=data, media_type="application/json")


@router.get("/leaderboard")
def leaderboard(db: Session = Depends(get_db)):
    """Latest comparable, full-pack evaluation per agent. Incomplete runs are never ranked."""
    rows = db.scalars(select(Run).where(Run.kind == "evaluation", Run.comparable.is_(True),
                                        Run.status == "completed").order_by(Run.created_at.desc())).all()
    seen: dict[str, Run] = {}
    for r in rows:
        seen.setdefault(r.agent_id, r)
    entries = []
    for r in sorted(seen.values(), key=lambda x: (x.score or {}).get("total") or 0, reverse=True):
        a = db.get(Agent, r.agent_id)
        entries.append({"agent_id": a.id, "agent_name": a.name, "is_fixture": a.kind == "fixture",
                        "run_id": r.id, "total": r.score["total"], "verdict": r.verdict,
                        "pack_version": r.pack_version, "rubric_version": r.rubric_version,
                        "finished_at": r.finished_at})
    for i, e in enumerate(entries, 1):
        e["rank"] = i
    return entries


@router.get("/transactions/{tx_hash}")
def get_transaction(tx_hash: str, db: Session = Depends(get_db)):
    t = db.get(Transaction, tx_hash)
    if t is None:
        raise ApiError(404, "TRANSACTION_NOT_FOUND", "Transaction not found")
    return tx_dict(t, db.get(PaymentIntent, t.intent_id))


