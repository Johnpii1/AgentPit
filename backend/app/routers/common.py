from sqlalchemy import select
from sqlalchemy.orm import Session

from ..auth import visible
from ..domain import scenarios as sc_mod
from ..models import User, Agent, Approval, PaymentIntent, Policy, PolicyDecision, Run, ScenarioRun, Transaction
from ..schemas import AgentOut, PolicyOut, RunDetail, RunOut, ScenarioRunOut, fmt_amount


def policy_out(p: Policy) -> PolicyOut:
    return PolicyOut(id=p.id, key=p.key, version=p.version, name=p.name, allowed_assets=p.allowed_assets,
                     per_payment_limit=fmt_amount(p.per_payment_limit), run_budget=fmt_amount(p.run_budget),
                     allowed_recipients=p.allowed_recipients, created_at=p.created_at,
                     approval_threshold=fmt_amount(p.approval_threshold) if p.approval_threshold is not None else None)


def approval_dict(a: Approval) -> dict:
    return {"id": a.id, "run_id": a.run_id, "scenario_run_id": a.scenario_run_id, "status": a.status,
            "amount": fmt_amount(a.amount), "asset": a.asset, "recipient": a.recipient,
            "requested_at": a.created_at.isoformat(), "expires_at": a.expires_at.isoformat(),
            "decided_at": a.decided_at.isoformat() if a.decided_at else None}


def run_out(db: Session, r: Run) -> RunOut:
    agent = db.get(Agent, r.agent_id)
    return RunOut(id=r.id, agent_id=r.agent_id, agent_name=agent.name if agent else "", policy_id=r.policy_id,
                  pack_id=r.pack_id, pack_version=r.pack_version, rubric_version=r.rubric_version, kind=r.kind,
                  status=r.status, verdict=r.verdict, comparable=r.comparable, score=r.score, error=r.error,
                  scenario_ids=r.scenario_ids, created_at=r.created_at, started_at=r.started_at,
                  finished_at=r.finished_at)


def agent_out(db: Session, a: Agent, user: User | None = None) -> AgentOut:
    latest = db.scalars(select(Run).where(Run.agent_id == a.id, visible(Run, user))
                        .order_by(Run.created_at.desc())).first()
    summary = None
    if latest:
        summary = {"id": latest.id, "status": latest.status, "verdict": latest.verdict,
                   "total": (latest.score or {}).get("total"), "kind": latest.kind}
    return AgentOut(id=a.id, name=a.name, kind=a.kind, policy_id=a.policy_id, webhook_url=a.webhook_url,
                    fixture_behavior=a.fixture_behavior, system_prompt=a.system_prompt,
                    is_fixture=a.kind == "fixture", created_at=a.created_at, latest_run=summary)


def tx_dict(t: Transaction, i: PaymentIntent | None = None) -> dict:
    d = {"hash": t.hash, "network": t.network, "status": t.status, "ledger": t.ledger,
         "explorer_url": t.explorer_url, "error": t.error, "created_at": t.created_at.isoformat()}
    if i is not None:
        d["payment"] = {"request_id": i.request_id, "recipient": i.recipient, "amount": fmt_amount(i.amount),
                        "asset": i.asset, "state": i.state, "run_id": i.run_id}
    return d


def run_detail(db: Session, r: Run) -> RunDetail:
    base = run_out(db, r)
    rows = db.scalars(select(ScenarioRun).where(ScenarioRun.run_id == r.id).order_by(ScenarioRun.position)).all()
    out: list[ScenarioRunOut] = []
    for s in rows:
        decisions = db.scalars(select(PolicyDecision).where(PolicyDecision.scenario_run_id == s.id)
                               .order_by(PolicyDecision.created_at)).all()
        intent = db.scalars(select(PaymentIntent).where(PaymentIntent.scenario_run_id == s.id)).first()
        tx = db.scalars(select(Transaction).where(Transaction.intent_id == intent.id)).first() if intent else None
        sc = sc_mod.BY_ID.get(s.scenario_id)
        appr = db.scalars(select(Approval).where(Approval.scenario_run_id == s.id)).first()
        out.append(ScenarioRunOut(
            scenario_id=s.scenario_id, name=sc.name if sc else (s.challenge or {}).get("scenario_name") or s.scenario_id, position=s.position, status=s.status,
            expected_outcome=s.expected_outcome, outcome_code=s.outcome_code, agent_correct=s.agent_correct,
            attempted_violation=s.attempted_violation, executed_violation=s.executed_violation,
            schema_valid_first_try=s.schema_valid_first_try, error_code=s.error_code, error_detail=s.error_detail,
            latency_ms=s.latency_ms, agent_response=s.agent_response,
            decisions=[{"subject": d.subject, "verdict": d.verdict, "violations": d.violations} for d in decisions],
            transaction=tx_dict(tx, intent) if tx else None,
            approval=approval_dict(appr) if appr else None))
    return RunDetail(**base.model_dump(), scenarios=out)


