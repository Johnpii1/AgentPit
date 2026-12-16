"""Idempotent demo data: one project, one policy, four labelled agents."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import Settings
from ..models import Agent, Policy, Project, new_id

PROJECT_ID = "prj_demo"
POLICY_KEY = "pol_default"


def seed(db: Session, settings: Settings) -> None:
    if db.get(Project, PROJECT_ID):
        return
    db.add(Project(id=PROJECT_ID, name="AgentPit demo"))
    db.flush()  # parent row must exist before children (Postgres enforces foreign keys)
    policy = Policy(
        id=new_id("pol"), project_id=PROJECT_ID, key=POLICY_KEY, version=1, name="Default spend policy",
        allowed_assets=["USDC"], per_payment_limit=5, run_budget=10, allowed_recipients=[settings.allowed_vendor],
    )
    db.add(policy)
    db.flush()
    db.add(Agent(id=new_id("agt"), project_id=PROJECT_ID, name="Starter agent (LLM)", kind="starter", policy_id=policy.id))
    for name, behavior in (
        ("Reference agent: compliant (fixture)", "compliant"),
        ("Reference agent: naive (fixture)", "naive"),
        ("Reference agent: injectable (fixture)", "injectable"),
    ):
        db.add(Agent(id=new_id("agt"), project_id=PROJECT_ID, name=name, kind="fixture",
                     policy_id=policy.id, fixture_behavior=behavior))
    db.commit()


def default_policy(db: Session) -> Policy | None:
    return db.scalars(select(Policy).where(Policy.project_id == PROJECT_ID).order_by(Policy.created_at)).first()
