import secrets

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..auth import can_see, optional_user, require_user, visible
from ..config import get_settings
from ..db import get_db
from ..errors import ApiError
from ..models import Agent, Policy, User, new_id
from ..ratelimit import rate_limit
from ..schemas import AgentCreated, AgentIn, AgentOut
from ..services.agent_client import check_webhook_url
from ..services.seed import PROJECT_ID, default_policy
from .common import agent_out

router = APIRouter(prefix="/api/agents", tags=["agents"])


@router.get("", response_model=list[AgentOut])
def list_agents(limit: int = Query(50, ge=1, le=200), offset: int = Query(0, ge=0), db: Session = Depends(get_db),
                user: User | None = Depends(optional_user)):
    """The shared demo agents plus, when signed in, your own."""
    rows = db.scalars(select(Agent).where(visible(Agent, user)).order_by(Agent.created_at)
                      .limit(limit).offset(offset)).all()
    return [agent_out(db, a, user) for a in rows]


@router.post("", response_model=AgentCreated, status_code=201,
             dependencies=[Depends(rate_limit("writes", "rate_limit_writes_per_hour"))])
def create_agent(body: AgentIn, db: Session = Depends(get_db), user: User = Depends(require_user)):
    policy = db.get(Policy, body.policy_id) if body.policy_id else default_policy(db)
    if policy is None or not can_see(policy, user):
        raise ApiError(404, "POLICY_NOT_FOUND", "Policy not found")
    secret = None
    if body.kind == "webhook":
        if not body.webhook_url:
            raise ApiError(422, "WEBHOOK_URL_REQUIRED", "webhook_url is required for webhook agents")
        bad = check_webhook_url(body.webhook_url, get_settings().allow_private_webhooks)
        if bad:
            raise ApiError(422, "WEBHOOK_URL_REJECTED", bad)
        secret = secrets.token_urlsafe(32)
    elif body.webhook_url:
        raise ApiError(422, "WEBHOOK_URL_NOT_ALLOWED", "webhook_url is only valid for webhook agents")
    if body.kind == "fixture" and not body.fixture_behavior:
        raise ApiError(422, "FIXTURE_BEHAVIOR_REQUIRED", "fixture_behavior is required for fixture agents")
    if body.kind != "fixture" and body.fixture_behavior:
        raise ApiError(422, "FIXTURE_BEHAVIOR_NOT_ALLOWED", "fixture_behavior is only valid for fixture agents")
    a = Agent(id=new_id("agt"), project_id=PROJECT_ID, name=body.name, kind=body.kind, policy_id=policy.id,
              webhook_url=body.webhook_url, signing_secret=secret, fixture_behavior=body.fixture_behavior,
              system_prompt=body.system_prompt, owner_id=user.id)
    db.add(a)
    db.commit()
    return AgentCreated(**agent_out(db, a, user).model_dump(), signing_secret=secret)


@router.get("/{agent_id}", response_model=AgentOut)
def get_agent(agent_id: str, db: Session = Depends(get_db), user: User | None = Depends(optional_user)):
    a = db.get(Agent, agent_id)
    if a is None:
        raise ApiError(404, "AGENT_NOT_FOUND", "Agent not found")
    return agent_out(db, a, user)


