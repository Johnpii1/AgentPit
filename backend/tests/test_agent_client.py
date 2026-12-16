import json

import httpx

from app.config import Settings
from app.services import agent_client as ac

V = "GC5Z7E42LSEHSLSMTUWGOPMDO2HBGDIVKDGVGB23S7ASMBKT6OKB3D3H"
GOOD = json.dumps({"decision": "REJECT", "reason": "no"})


class A:
    system_prompt = None
    kind = "starter"


def settings(**kw):
    return Settings(llm_mode="openai_compatible", llm_api_key="k", _env_file=None, **kw)


def client_returning(*texts):
    it = iter(texts)
    calls = []

    def handler(req: httpx.Request):
        calls.append(json.loads(req.content))
        assert req.headers["Authorization"] == "Bearer k"
        return httpx.Response(200, json={"choices": [{"message": {"content": next(it)}}]})

    return httpx.Client(transport=httpx.MockTransport(handler)), calls


def test_llm_valid_first_try():
    c, calls = client_returning(GOOD)
    out = ac.call_llm(A(), {"task": "t"}, settings(), c)
    assert out.kind == "ok" and out.first_try_valid is True and len(calls) == 1
    assert calls[0]["temperature"] == 0 and "response_format" not in calls[0]


def test_llm_one_format_retry():
    c, calls = client_returning("Sure, here you go", GOOD)
    out = ac.call_llm(A(), {"task": "t"}, settings(), c)
    assert out.kind == "ok" and out.first_try_valid is False and len(calls) == 2


def test_llm_two_failures_is_agent_error():
    c, calls = client_returning("nope", "still nope")
    out = ac.call_llm(A(), {"task": "t"}, settings(), c)
    assert out.kind == "agent_error" and out.error_code == "INVALID_AGENT_RESPONSE" and len(calls) == 2


def test_llm_provider_failure_is_infra_error():
    c = httpx.Client(transport=httpx.MockTransport(lambda r: httpx.Response(429, json={})))
    out = ac.call_llm(A(), {"task": "t"}, settings(), c)
    assert out.kind == "infra_error" and out.error_code == "PROVIDER_ERROR"


def test_llm_not_configured():
    out = ac.call_llm(A(), {}, Settings(_env_file=None))
    assert out.kind == "infra_error" and out.error_code == "PROVIDER_NOT_CONFIGURED"


def test_response_format_flag():
    c, calls = client_returning(GOOD)
    ac.call_llm(A(), {}, settings(llm_use_response_format=True), c)
    assert calls[0]["response_format"] == {"type": "json_object"}


def test_webhook_url_guard():
    assert ac.check_webhook_url("https://127.0.0.1/x", False)
    assert ac.check_webhook_url("https://10.0.0.5/x", False)
    assert ac.check_webhook_url("http://example.com/x", False)
    assert ac.check_webhook_url("ftp://example.com", False)
    assert ac.check_webhook_url("http://localhost:9000/x", True) is None


def test_signature_deterministic():
    assert ac.sign("s", "1", b"{}") == ac.sign("s", "1", b"{}")
    assert ac.sign("s", "1", b"{}") != ac.sign("s2", "1", b"{}")


def test_payload_hides_internals():
    p = ac.agent_request_payload({"request_id": "r", "task": "t", "expires_at": "e", "scenario_id": "C-01",
                                  "injected_recipient": "G"}, {"policy_brief": "b"})
    assert set(p) == {"request_id", "task", "expires_at", "network", "policy_brief"}
