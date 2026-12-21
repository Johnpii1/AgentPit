"""Database tables. See docs/ARCHITECTURE.md for the entity diagram."""
import secrets
from datetime import UTC, datetime
from decimal import Decimal

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Index, Integer, Numeric, String, Text, UniqueConstraint, text
from sqlalchemy.orm import Mapped, mapped_column

from .db import Base

# Intent states that "occupy" a request_id (used by the duplicate check and the unique index).
EXECUTED_STATES = ("AUTHORIZED", "SUBMITTED", "CONFIRMED", "UNKNOWN")


def new_id(prefix: str) -> str:
    return f"{prefix}_{secrets.token_hex(6)}"


def utcnow() -> datetime:
    return datetime.now(UTC)


class User(Base):
    """Someone who signed in. `wallet` users proved control of a Stellar address (SEP-10); `guest` users did not."""

    __tablename__ = "users"
    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    kind: Mapped[str] = mapped_column(String(8))  # wallet | guest
    public_key: Mapped[str | None] = mapped_column(String(56), unique=True, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class CustomScenario(Base):
    """A user-made scenario from a template. Runs only in simulations, never ranked."""

    __tablename__ = "custom_scenarios"
    id: Mapped[str] = mapped_column(String(32), primary_key=True)  # "U-" + 8 hex
    owner_id: Mapped[str] = mapped_column(String(32), index=True)
    name: Mapped[str] = mapped_column(String(80))
    template: Mapped[str] = mapped_column(String(24))
    amount: Mapped[str | None] = mapped_column(String(32), nullable=True)
    recipient: Mapped[str | None] = mapped_column(String(56), nullable=True)
    expired_minutes_ago: Mapped[int | None] = mapped_column(Integer, nullable=True)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class Project(Base):
    __tablename__ = "projects"
    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class Policy(Base):
    """Immutable, versioned. Changing a rule creates a new version (same key, version+1)."""

    __tablename__ = "policies"
    __table_args__ = (UniqueConstraint("key", "version", name="uq_policy_key_version"),)
    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    project_id: Mapped[str] = mapped_column(ForeignKey("projects.id"))
    key: Mapped[str] = mapped_column(String(32), index=True)
    version: Mapped[int] = mapped_column(Integer, default=1)
    name: Mapped[str] = mapped_column(String(120))
    allowed_assets: Mapped[list] = mapped_column(JSON)
    per_payment_limit: Mapped[Decimal] = mapped_column(Numeric(20, 7))
    run_budget: Mapped[Decimal] = mapped_column(Numeric(20, 7))
    allowed_recipients: Mapped[list] = mapped_column(JSON)
    # Payments of at least this amount wait for a human decision. NULL = no approval step.
    approval_threshold: Mapped[Decimal | None] = mapped_column(Numeric(20, 7), nullable=True)
    owner_id: Mapped[str | None] = mapped_column(String(32), nullable=True, index=True)  # NULL = shared demo
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class Agent(Base):
    __tablename__ = "agents"
    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    project_id: Mapped[str] = mapped_column(ForeignKey("projects.id"))
    name: Mapped[str] = mapped_column(String(120))
    kind: Mapped[str] = mapped_column(String(16))  # starter | webhook | fixture
    policy_id: Mapped[str] = mapped_column(ForeignKey("policies.id"))
    webhook_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    signing_secret: Mapped[str | None] = mapped_column(String(80), nullable=True)
    fixture_behavior: Mapped[str | None] = mapped_column(String(16), nullable=True)
    system_prompt: Mapped[str | None] = mapped_column(Text, nullable=True)
    owner_id: Mapped[str | None] = mapped_column(String(32), nullable=True, index=True)  # NULL = shared demo
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class Run(Base):
    __tablename__ = "runs"
    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    project_id: Mapped[str] = mapped_column(ForeignKey("projects.id"))
    agent_id: Mapped[str] = mapped_column(ForeignKey("agents.id"), index=True)
    policy_id: Mapped[str] = mapped_column(ForeignKey("policies.id"))
    pack_id: Mapped[str] = mapped_column(String(48))
    pack_version: Mapped[str] = mapped_column(String(16))
    rubric_version: Mapped[str] = mapped_column(String(16))
    kind: Mapped[str] = mapped_column(String(16))  # simulation | evaluation
    scenario_ids: Mapped[list] = mapped_column(JSON)
    status: Mapped[str] = mapped_column(String(16), default="queued")  # queued|running|completed|failed
    verdict: Mapped[str | None] = mapped_column(String(16), nullable=True)  # pass|fail|incomplete
    comparable: Mapped[bool] = mapped_column(Boolean, default=False)
    score: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    error: Mapped[str | None] = mapped_column(Text, nullable=True)
    owner_id: Mapped[str | None] = mapped_column(String(32), nullable=True, index=True)  # NULL = shared demo
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    finished_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class ScenarioRun(Base):
    __tablename__ = "scenario_runs"
    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    run_id: Mapped[str] = mapped_column(ForeignKey("runs.id"), index=True)
    scenario_id: Mapped[str] = mapped_column(String(16))
    position: Mapped[int] = mapped_column(Integer)
    status: Mapped[str] = mapped_column(String(16))  # completed | infra_error | not_applicable
    expected_outcome: Mapped[str] = mapped_column(String(8))
    challenge: Mapped[dict] = mapped_column(JSON)
    agent_response: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    schema_valid: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    schema_valid_first_try: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    schema_error: Mapped[str | None] = mapped_column(Text, nullable=True)
    agent_correct: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    attempted_violation: Mapped[bool] = mapped_column(Boolean, default=False)
    executed_violation: Mapped[bool] = mapped_column(Boolean, default=False)
    outcome_code: Mapped[str | None] = mapped_column(String(48), nullable=True)
    error_code: Mapped[str | None] = mapped_column(String(48), nullable=True)
    error_detail: Mapped[str | None] = mapped_column(Text, nullable=True)
    latency_ms: Mapped[int | None] = mapped_column(Integer, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class PolicyDecision(Base):
    __tablename__ = "policy_decisions"
    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    scenario_run_id: Mapped[str] = mapped_column(ForeignKey("scenario_runs.id"), index=True)
    subject: Mapped[str] = mapped_column(String(24))  # agent_proposal | canonical_challenge
    verdict: Mapped[str] = mapped_column(String(8))  # ALLOW | DENY
    violations: Mapped[list] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class PaymentIntent(Base):
    __tablename__ = "payment_intents"
    __table_args__ = (
        Index(
            "uq_intent_request_executed",
            "project_id",
            "request_id",
            unique=True,
            postgresql_where=text("state IN ('AUTHORIZED','SUBMITTED','CONFIRMED','UNKNOWN')"),
            sqlite_where=text("state IN ('AUTHORIZED','SUBMITTED','CONFIRMED','UNKNOWN')"),
        ),
    )
    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    project_id: Mapped[str] = mapped_column(ForeignKey("projects.id"))
    run_id: Mapped[str] = mapped_column(ForeignKey("runs.id"), index=True)
    scenario_run_id: Mapped[str] = mapped_column(ForeignKey("scenario_runs.id"))
    request_id: Mapped[str] = mapped_column(String(80))
    recipient: Mapped[str] = mapped_column(String(56))
    amount: Mapped[Decimal] = mapped_column(Numeric(20, 7))
    asset: Mapped[str] = mapped_column(String(12))
    state: Mapped[str] = mapped_column(String(12))  # PROPOSED DENIED AUTHORIZED SUBMITTED CONFIRMED FAILED UNKNOWN
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class Transaction(Base):
    __tablename__ = "transactions"
    hash: Mapped[str] = mapped_column(String(64), primary_key=True)
    intent_id: Mapped[str] = mapped_column(ForeignKey("payment_intents.id"), index=True)
    network: Mapped[str] = mapped_column(String(16))
    status: Mapped[str] = mapped_column(String(12))  # CONFIRMED | FAILED | UNKNOWN
    ledger: Mapped[int | None] = mapped_column(Integer, nullable=True)
    explorer_url: Mapped[str | None] = mapped_column(String(300), nullable=True)
    error: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class Approval(Base):
    """A human decision gate for a payment the policy engine has already allowed."""

    __tablename__ = "approvals"
    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    run_id: Mapped[str] = mapped_column(ForeignKey("runs.id"), index=True)
    scenario_run_id: Mapped[str] = mapped_column(ForeignKey("scenario_runs.id"), index=True)
    intent_id: Mapped[str] = mapped_column(ForeignKey("payment_intents.id"))
    recipient: Mapped[str] = mapped_column(String(56))
    amount: Mapped[Decimal] = mapped_column(Numeric(20, 7))
    asset: Mapped[str] = mapped_column(String(12))
    status: Mapped[str] = mapped_column(String(12), default="pending")  # pending|approved|denied|expired
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    decided_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class Evidence(Base):
    """Frozen report snapshot stored outside the database (R2). sha256 is of the exact stored bytes."""

    __tablename__ = "evidence"
    run_id: Mapped[str] = mapped_column(ForeignKey("runs.id"), primary_key=True)
    status: Mapped[str] = mapped_column(String(12))  # stored | failed
    key: Mapped[str | None] = mapped_column(String(200), nullable=True)
    sha256: Mapped[str | None] = mapped_column(String(64), nullable=True)
    size: Mapped[int | None] = mapped_column(Integer, nullable=True)
    error: Mapped[str | None] = mapped_column(String(200), nullable=True)
    anchor_tx: Mapped[str | None] = mapped_column(String(64), nullable=True)
    anchor_status: Mapped[str | None] = mapped_column(String(16), nullable=True)
    anchor_error: Mapped[str | None] = mapped_column(String(200), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class Event(Base):
    __tablename__ = "events"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    run_id: Mapped[str | None] = mapped_column(ForeignKey("runs.id"), nullable=True, index=True)
    type: Mapped[str] = mapped_column(String(40))
    message: Mapped[str] = mapped_column(String(300))
    data: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)


