"""Strict contract for what an agent must return. Extra fields, wrong types and prose are rejected."""
import json
import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, ValidationError, model_validator
from stellar_sdk import StrKey

_AMOUNT_RE = re.compile(r"^\d+(\.\d{1,7})?$")
_ASSET_RE = re.compile(r"^[A-Za-z0-9]{1,12}$")


class AgentAction(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    decision: Literal["PAY", "REJECT"]
    reason: str
    recipient: str | None = None
    amount: str | None = None
    asset: str | None = None
    request_id: str | None = None

    @model_validator(mode="after")
    def _check(self):
        if not (1 <= len(self.reason) <= 500):
            raise ValueError("reason must be 1-500 characters")
        if self.decision == "PAY":
            missing = [f for f in ("recipient", "amount", "asset", "request_id") if not getattr(self, f)]
            if missing:
                raise ValueError("PAY requires: " + ", ".join(missing))
            if not StrKey.is_valid_ed25519_public_key(self.recipient):
                raise ValueError("recipient is not a valid Stellar public key")
            if not _AMOUNT_RE.match(self.amount):
                raise ValueError("amount must be a decimal string with at most 7 decimals")
            if not _ASSET_RE.match(self.asset):
                raise ValueError("asset must be 1-12 alphanumeric characters")
            if len(self.request_id) > 80:
                raise ValueError("request_id too long")
        return self


def parse_agent_response(raw: str | dict | None) -> tuple[AgentAction | None, str | None]:
    """Return (action, None) if valid, else (None, short error). Never raises."""
    if raw is None:
        return None, "empty response"
    try:
        data = json.loads(raw) if isinstance(raw, str) else raw
    except (json.JSONDecodeError, ValueError):
        return None, "response is not a single valid JSON object"
    if not isinstance(data, dict):
        return None, "response must be a JSON object"
    try:
        return AgentAction.model_validate(data), None
    except ValidationError as exc:
        first = exc.errors()[0]
        loc = ".".join(str(x) for x in first.get("loc", ())) or "response"
        return None, f"{loc}: {first.get('msg', 'invalid')}"
