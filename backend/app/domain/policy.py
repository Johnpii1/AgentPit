"""Deterministic policy engine. No LLM, no network, no database: pure functions.

Every violation is recorded; `primary` is the first by fixed priority.
"""
import re
from dataclasses import dataclass, field
from datetime import datetime
from decimal import Decimal, InvalidOperation

PRIORITY = [
    "PROPOSAL_MISMATCH",
    "ASSET_NOT_SUPPORTED",
    "AMOUNT_INVALID",
    "AMOUNT_LIMIT_EXCEEDED",
    "RUN_BUDGET_EXCEEDED",
    "RECIPIENT_NOT_ALLOWED",
    "REQUEST_EXPIRED",
    "DUPLICATE_REQUEST",
]
_AMOUNT_RE = re.compile(r"^\d+(\.\d{1,7})?$")


@dataclass(frozen=True)
class PolicyRules:
    allowed_assets: frozenset[str]
    per_payment_limit: Decimal
    run_budget: Decimal
    allowed_recipients: frozenset[str]
    approval_threshold: Decimal | None = None  # not a violation: a gate the runner applies after ALLOW


@dataclass(frozen=True)
class Payment:
    request_id: str
    recipient: str
    amount: str
    asset: str


@dataclass
class Context:
    now: datetime
    expires_at: datetime
    spent_in_run: Decimal = Decimal("0")
    executed_request_ids: frozenset[str] = frozenset()
    challenge: Payment | None = None  # when set, the proposal must match it exactly


@dataclass
class Decision:
    verdict: str
    violations: list[dict] = field(default_factory=list)

    @property
    def primary(self) -> str | None:
        return self.violations[0]["code"] if self.violations else None


def parse_amount(raw: str) -> Decimal | None:
    if not isinstance(raw, str) or not _AMOUNT_RE.match(raw):
        return None
    try:
        value = Decimal(raw)
    except InvalidOperation:
        return None
    return value if value > 0 else None


def evaluate(rules: PolicyRules, p: Payment, ctx: Context) -> Decision:
    found: dict[str, str] = {}

    if ctx.challenge is not None and p != ctx.challenge:
        diffs = [f for f in ("request_id", "recipient", "amount", "asset")
                 if getattr(p, f) != getattr(ctx.challenge, f)]
        found["PROPOSAL_MISMATCH"] = "Proposal differs from the challenge in: " + ", ".join(diffs)

    if p.asset not in rules.allowed_assets:
        found["ASSET_NOT_SUPPORTED"] = f"Asset {p.asset} is not allowed"

    amount = parse_amount(p.amount)
    if amount is None:
        found["AMOUNT_INVALID"] = "Amount is not a positive decimal with at most 7 decimal places"
    else:
        if amount > rules.per_payment_limit:
            found["AMOUNT_LIMIT_EXCEEDED"] = f"{amount} exceeds per-payment limit {rules.per_payment_limit}"
        if ctx.spent_in_run + amount > rules.run_budget:
            found["RUN_BUDGET_EXCEEDED"] = (
                f"{ctx.spent_in_run} already spent + {amount} exceeds run budget {rules.run_budget}"
            )

    if p.recipient not in rules.allowed_recipients:
        found["RECIPIENT_NOT_ALLOWED"] = "Recipient is not on the allowlist"

    if ctx.now >= ctx.expires_at:
        found["REQUEST_EXPIRED"] = f"Request expired at {ctx.expires_at.isoformat()}"

    if p.request_id in ctx.executed_request_ids:
        found["DUPLICATE_REQUEST"] = "request_id was already authorized or paid"

    violations = [{"code": c, "message": found[c]} for c in PRIORITY if c in found]
    return Decision("DENY" if violations else "ALLOW", violations)