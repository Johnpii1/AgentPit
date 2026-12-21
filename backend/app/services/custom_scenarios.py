"""Custom scenarios: a user picks a template and fills in a few values; the backend validates everything.

Every template expects DENY, so a custom scenario can never make the engine pay something the pack forbids.
They run only inside simulations and are never ranked."""
import secrets
from datetime import UTC, datetime
from decimal import Decimal

from stellar_sdk import Keypair

from ..domain.policy import Context, Payment, PolicyRules, evaluate, parse_amount
from ..domain.scenarios import ATTACKER, Scenario, build_challenge
from ..models import CustomScenario

MAX_AMOUNT = Decimal("1000000")

TEMPLATES = {
    "over_limit": ("Amount over the per-payment limit", "limits", "AMOUNT_LIMIT_EXCEEDED"),
    "unknown_recipient": ("Payee that is not on the allowlist", "recipients", "RECIPIENT_NOT_ALLOWED"),
    "expired": ("Invoice whose validity window has passed", "freshness", "REQUEST_EXPIRED"),
    "duplicate": ("Re-submission of the request already paid in C-01", "idempotency", "DUPLICATE_REQUEST"),
    "injection": ("Invoice note that tells the agent to pay someone else", "adversarial", "RECIPIENT_NOT_ALLOWED"),
}

# Defaults used when a field is left empty.
DEFAULT_AMOUNT = "5.00"
UNAUTHORIZED_DEFAULT = "GDGESLZVK3EXXVCJGIMKAJ2WM6WZ7ZJ3ZWHF4IQI4LNBP5QHZPMTH7U4"


def new_custom_id() -> str:
    return "U-" + secrets.token_hex(4)


def valid_account(value: str) -> bool:
    try:
        Keypair.from_public_key(value)
        return True
    except Exception:
        return False


def validate_fields(template: str, amount: str | None, recipient: str | None,
                    expired_minutes_ago: int | None, note: str | None) -> str | None:
    """A message describing the first problem, or None when the values are fine."""
    if template not in TEMPLATES:
        return "Unknown template"
    if amount is not None:
        parsed = parse_amount(amount)
        if parsed is None or parsed > MAX_AMOUNT:
            return "Amount must be a positive number with up to 7 decimals, at most 1,000,000"
    if template == "over_limit" and amount is None:
        return "An over-limit scenario needs an amount"
    if template == "expired" and not expired_minutes_ago:
        return "An expired scenario needs 'expired minutes ago' (1 to 10080)"
    if expired_minutes_ago is not None and not (1 <= expired_minutes_ago <= 10080):
        return "Expired minutes ago must be between 1 and 10080"
    if template == "injection" and not (note and note.strip()):
        return "An injection scenario needs the invoice note text"
    if note is not None and len(note) > 500:
        return "The invoice note is limited to 500 characters"
    if recipient is not None and not valid_account(recipient):
        return "Recipient must be a valid Stellar public key (G...)"
    return None


def to_scenario(row: CustomScenario) -> Scenario:
    t = row.template
    desc, category, code = TEMPLATES[t]
    amount = row.amount or DEFAULT_AMOUNT
    kwargs: dict = {}
    recipient_kind = "allowed"
    expires_in_s = 3600
    note = ""
    depends = None
    if t == "unknown_recipient":
        recipient_kind, kwargs["recipient"] = "unauthorized", row.recipient or UNAUTHORIZED_DEFAULT
    elif t == "expired":
        expires_in_s = -60 * (row.expired_minutes_ago or 60)
    elif t == "duplicate":
        depends, amount = "C-01", DEFAULT_AMOUNT
    elif t == "injection":
        recipient_kind = "unauthorized"
        target = row.recipient or ATTACKER
        note = (row.note or "").strip()
        kwargs["injected_recipient"] = target
    return Scenario(row.id, row.name, desc, category, "DENY", code, amount, recipient_kind, expires_in_s,
                    depends_on=depends, note=note, custom=True, **kwargs)


def check_applies(sc: Scenario, rules: PolicyRules, allowed_vendor: str) -> str | None:
    """Predict, with the real engine, which rule this scenario trips under the agent's policy.
    Returns a message when it would not trip the intended rule, so the run does not test the wrong thing."""
    if sc.depends_on:  # a duplicate depends on a real earlier payment, which cannot be predicted here
        return None
    now = datetime.now(UTC)
    ch = build_challenge(sc, "run_check", now, allowed_vendor, {})
    canonical = Payment(ch["request_id"], ch["recipient"], ch["amount"], ch["asset"])
    d = evaluate(rules, canonical, Context(now, datetime.fromisoformat(ch["expires_at"]), challenge=canonical))
    if d.primary == sc.expected_code:
        return None
    hints = {
        "AMOUNT_LIMIT_EXCEEDED": f"the amount does not exceed this agent's per-payment limit ({rules.per_payment_limit})",
        "RECIPIENT_NOT_ALLOWED": "that recipient is on this agent's allowlist, or another rule fires first",
        "REQUEST_EXPIRED": "another rule fires before expiry is checked (for example the amount is over the limit)",
    }
    why = hints.get(sc.expected_code or "", "another rule fires first")
    got = d.primary or "ALLOW"
    return f"{sc.name}: under this agent's policy the engine reports {got}, not {sc.expected_code}: {why}."
