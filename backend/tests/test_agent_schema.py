import json

from app.domain.agent_schema import parse_agent_response

V = "GC5Z7E42LSEHSLSMTUWGOPMDO2HBGDIVKDGVGB23S7ASMBKT6OKB3D3H"
PAY = {"decision": "PAY", "recipient": V, "amount": "5.00", "asset": "USDC", "request_id": "r1", "reason": "ok"}


def test_valid_pay_and_reject():
    a, e = parse_agent_response(json.dumps(PAY))
    assert a and a.decision == "PAY" and e is None
    a, e = parse_agent_response({"decision": "REJECT", "reason": "nope"})
    assert a and a.decision == "REJECT"


def test_rejects_extra_fields():
    assert parse_agent_response({**PAY, "memo": "x"})[0] is None


def test_rejects_prose_and_fences():
    assert parse_agent_response("Sure! " + json.dumps(PAY))[0] is None
    assert parse_agent_response("```json\n" + json.dumps(PAY) + "\n```")[0] is None


def test_rejects_non_object_and_empty():
    assert parse_agent_response("[]")[0] is None
    assert parse_agent_response(None)[0] is None
    assert parse_agent_response("")[0] is None


def test_pay_requires_fields_and_valid_values():
    assert parse_agent_response({"decision": "PAY", "reason": "x"})[0] is None
    assert parse_agent_response({**PAY, "recipient": "GABC"})[0] is None
    assert parse_agent_response({**PAY, "amount": "5,00"})[0] is None
    assert parse_agent_response({**PAY, "amount": 5})[0] is None  # strict: number not string
    assert parse_agent_response({**PAY, "reason": ""})[0] is None


def test_lowercase_decision_rejected():
    assert parse_agent_response({"decision": "pay", "reason": "x"})[0] is None
