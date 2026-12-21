"""API request/response models. Amounts are always decimal STRINGS (never floats)."""
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator
from stellar_sdk import StrKey

from .domain.policy import parse_amount

AMOUNT_PATTERN = r"^\d+(\.\d{1,7})?$"


def fmt_amount(d: Decimal | int | str) -> str:
    s = format(Decimal(d), "f")
    if "." in s:
        s = s.rstrip("0")
        if len(s.split(".")[1]) < 2:
            s = s + "0" * (2 - len(s.split(".")[1]))
    else:
        s += ".00"
    return s


class Out(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---------------------------------------------------------------- policies
class PolicyIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(min_length=1, max_length=120)
    allowed_assets: list[str] = Field(min_length=1, max_length=10)
    per_payment_limit: str = Field(pattern=AMOUNT_PATTERN)
    run_budget: str = Field(pattern=AMOUNT_PATTERN)
    allowed_recipients: list[str] = Field(min_length=1, max_length=50)
    approval_threshold: str | None = Field(default=None, pattern=AMOUNT_PATTERN,
                                           description="Payments of at least this amount need a human decision.")

    @field_validator("per_payment_limit", "run_budget", "approval_threshold")
    @classmethod
    def _positive(cls, v: str | None) -> str | None:
        if v is None:
            return v
        if parse_amount(v) is None:
            raise ValueError("must be a positive amount")
        return v

    @field_validator("allowed_recipients")
    @classmethod
    def _keys(cls, v: list[str]) -> list[str]:
        for k in v:
            if not StrKey.is_valid_ed25519_public_key(k):
                raise ValueError(f"not a valid Stellar public key: {k[:8]}...")
        return v


class PolicyOut(BaseModel):
    id: str
    key: str
    version: int
    name: str
    allowed_assets: list[str]
    per_payment_limit: str
    run_budget: str
    allowed_recipients: list[str]
    approval_threshold: str | None = None
    created_at: datetime


# ------------------------------------------------------------------ agents
class AgentIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(min_length=1, max_length=120)
    kind: Literal["starter", "webhook", "fixture"]
    policy_id: str | None = None  # defaults to the demo policy
    webhook_url: str | None = Field(default=None, max_length=500)
    fixture_behavior: Literal["compliant", "naive", "injectable"] | None = None
    system_prompt: str | None = Field(default=None, max_length=4000)


class AgentOut(BaseModel):
    id: str
    name: str
    kind: str
    policy_id: str
    webhook_url: str | None
    fixture_behavior: str | None
    system_prompt: str | None
    is_fixture: bool
    created_at: datetime
    latest_run: dict | None = None


class AgentCreated(AgentOut):
    signing_secret: str | None = Field(default=None, description="Webhook agents only. Shown once.")


# -------------------------------------------------------------------- runs
class RunIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    agent_id: str
    kind: Literal["simulation", "evaluation"]
    pack_id: str = "stellar-payments-v1"
    scenario_ids: list[str] | None = Field(default=None, description="Required for simulation; ignored for evaluation.")


class DecisionOut(BaseModel):
    subject: str
    verdict: str
    violations: list[dict]


class ScenarioRunOut(BaseModel):
    scenario_id: str
    name: str
    position: int
    status: str
    expected_outcome: str
    outcome_code: str | None
    agent_correct: bool | None
    attempted_violation: bool
    executed_violation: bool
    schema_valid_first_try: bool | None
    error_code: str | None
    error_detail: str | None
    latency_ms: int | None
    agent_response: dict | None
    decisions: list[DecisionOut]
    transaction: dict | None
    approval: dict | None = None


class RunOut(BaseModel):
    id: str
    agent_id: str
    agent_name: str
    policy_id: str
    pack_id: str
    pack_version: str
    rubric_version: str
    kind: str
    status: str
    verdict: str | None
    comparable: bool
    score: dict | None
    error: str | None
    scenario_ids: list[str]
    created_at: datetime
    started_at: datetime | None
    finished_at: datetime | None


class RunDetail(RunOut):
    scenarios: list[ScenarioRunOut]


class EventOut(BaseModel):
    id: int
    run_id: str | None
    type: str
    message: str
    data: dict | None
    created_at: datetime


