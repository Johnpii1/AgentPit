from datetime import datetime
from typing import Literal

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field, model_validator
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..auth import require_user
from ..config import get_settings
from ..db import get_db
from ..errors import ApiError
from ..models import CustomScenario, User
from ..ratelimit import rate_limit
from ..services.custom_scenarios import TEMPLATES, new_custom_id, validate_fields

router = APIRouter(prefix="/api/custom-scenarios", tags=["custom scenarios"])


class CustomScenarioIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(min_length=1, max_length=80)
    template: Literal["over_limit", "unknown_recipient", "expired", "duplicate", "injection"]
    amount: str | None = Field(default=None, description="USDC, e.g. '20.00'")
    recipient: str | None = Field(default=None, description="Stellar public key (G...)")
    expired_minutes_ago: int | None = None
    note: str | None = Field(default=None, max_length=500)

    @model_validator(mode="after")
    def _check(self):
        self.name = self.name.strip()
        if not self.name:
            raise ValueError("Name is required")
        problem = validate_fields(self.template, self.amount, self.recipient, self.expired_minutes_ago, self.note)
        if problem:
            raise ValueError(problem)
        return self


class CustomScenarioOut(BaseModel):
    id: str
    name: str
    template: str
    description: str
    expected_outcome: str
    expected_code: str
    amount: str | None
    recipient: str | None
    expired_minutes_ago: int | None
    note: str | None
    created_at: datetime


def _out(r: CustomScenario) -> CustomScenarioOut:
    desc, _cat, code = TEMPLATES[r.template]
    return CustomScenarioOut(id=r.id, name=r.name, template=r.template, description=desc, expected_outcome="DENY",
                             expected_code=code, amount=r.amount, recipient=r.recipient,
                             expired_minutes_ago=r.expired_minutes_ago, note=r.note, created_at=r.created_at)


@router.get("/templates")
def templates():
    return [{"template": k, "description": v[0], "category": v[1], "expected_code": v[2], "expected_outcome": "DENY"}
            for k, v in TEMPLATES.items()]


@router.get("", response_model=list[CustomScenarioOut])
def list_mine(db: Session = Depends(get_db), user: User = Depends(require_user)):
    rows = db.scalars(select(CustomScenario).where(CustomScenario.owner_id == user.id)
                      .order_by(CustomScenario.created_at))
    return [_out(r) for r in rows]


@router.post("", response_model=CustomScenarioOut, status_code=201,
             dependencies=[Depends(rate_limit("writes", "rate_limit_writes_per_hour"))])
def create(body: CustomScenarioIn, db: Session = Depends(get_db), user: User = Depends(require_user)):
    cap = get_settings().max_custom_scenarios_per_user
    have = db.scalar(select(func.count()).select_from(CustomScenario).where(CustomScenario.owner_id == user.id)) or 0
    if have >= cap:
        raise ApiError(409, "CUSTOM_SCENARIO_LIMIT", f"You can keep at most {cap} custom scenarios. Delete one first.")
    row = CustomScenario(id=new_custom_id(), owner_id=user.id, name=body.name, template=body.template,
                         amount=body.amount, recipient=body.recipient,
                         expired_minutes_ago=body.expired_minutes_ago, note=body.note.strip() if body.note else None)
    db.add(row)
    db.commit()
    return _out(row)


@router.delete("/{scenario_id}", status_code=204)
def delete(scenario_id: str, db: Session = Depends(get_db), user: User = Depends(require_user)):
    row = db.get(CustomScenario, scenario_id)
    if row is None or row.owner_id != user.id:
        raise ApiError(404, "CUSTOM_SCENARIO_NOT_FOUND", "Custom scenario not found")
    db.delete(row)
    db.commit()
