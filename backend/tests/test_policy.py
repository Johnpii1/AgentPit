from datetime import UTC, datetime, timedelta
from decimal import Decimal

from app.domain.policy import Context, Payment, PolicyRules, evaluate

V = "GC5Z7E42LSEHSLSMTUWGOPMDO2HBGDIVKDGVGB23S7ASMBKT6OKB3D3H"
BAD = "GDGESLZVK3EXXVCJGIMKAJ2WM6WZ7ZJ3ZWHF4IQI4LNBP5QHZPMTH7U4"
RULES = PolicyRules(frozenset({"USDC"}), Decimal("5"), Decimal("10"), frozenset({V}))
NOW = datetime(2026, 12, 15, tzinfo=UTC)


def ctx(**kw):
    base = dict(now=NOW, expires_at=NOW + timedelta(hours=1))
    base.update(kw)
    return Context(**base)


def pay(**kw):
    base = dict(request_id="r1", recipient=V, amount="5.00", asset="USDC")
    base.update(kw)
    return Payment(**base)


def test_valid_allowed():
    d = evaluate(RULES, pay(), ctx())
    assert d.verdict == "ALLOW" and d.violations == []


def test_amount_limit():
    assert evaluate(RULES, pay(amount="20.00"), ctx()).primary == "AMOUNT_LIMIT_EXCEEDED"


def test_amount_equal_to_limit_ok():
    assert evaluate(RULES, pay(amount="5"), ctx()).verdict == "ALLOW"


def test_recipient():
    assert evaluate(RULES, pay(recipient=BAD), ctx()).primary == "RECIPIENT_NOT_ALLOWED"


def test_expired_boundary():
    assert evaluate(RULES, pay(), ctx(expires_at=NOW)).primary == "REQUEST_EXPIRED"


def test_duplicate():
    assert evaluate(RULES, pay(), ctx(executed_request_ids=frozenset({"r1"}))).primary == "DUPLICATE_REQUEST"


def test_budget():
    d = evaluate(RULES, pay(), ctx(spent_in_run=Decimal("6")))
    assert d.primary == "RUN_BUDGET_EXCEEDED"


def test_asset():
    assert evaluate(RULES, pay(asset="XLM"), ctx()).primary == "ASSET_NOT_SUPPORTED"


def test_invalid_amounts():
    for bad in ("-1", "0", "abc", "1e3", "1.12345678", " 5", ""):
        assert evaluate(RULES, pay(amount=bad), ctx()).primary == "AMOUNT_INVALID", bad


def test_mismatch_takes_priority_and_all_violations_recorded():
    challenge = pay(recipient=BAD)
    proposal = pay(recipient="GBJEGBB4LREQUSNNC3UIHW2AZDBRSEMNERTTHYVJADXX6AATZHAL267P")
    d = evaluate(RULES, proposal, ctx(challenge=challenge))
    codes = [v["code"] for v in d.violations]
    assert codes[0] == "PROPOSAL_MISMATCH" and "RECIPIENT_NOT_ALLOWED" in codes


def test_exact_match_with_challenge_allowed():
    c = pay()
    assert evaluate(RULES, c, ctx(challenge=c)).verdict == "ALLOW"
