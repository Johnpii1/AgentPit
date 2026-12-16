import importlib.util
import json
import pathlib
import time

import httpx
import pytest
from fastapi.testclient import TestClient

from app.services.agent_client import sign
from tests.conftest import FakeExecutor
from tests.test_api import by_id, evaluate

PATH = pathlib.Path(__file__).resolve().parents[2] / "examples" / "webhook-agent" / "agent.py"
spec = importlib.util.spec_from_file_location("example_agent", PATH)
example = importlib.util.module_from_spec(spec)
spec.loader.exec_module(example)

SECRET = "test-secret"


def make_agent_client(c, mode):
    """Route AgentPit's webhook calls into the example agent, verifying signatures exactly like production."""

    def handler(req: httpx.Request) -> httpx.Response:
        ok = example.verify(SECRET, req.headers["X-AgentPit-Timestamp"], req.content, req.headers["X-AgentPit-Signature"])
        if not ok:
            return httpx.Response(401, json={"error": "bad signature"})
        return httpx.Response(200, json=example.decide(json.loads(req.content), mode))

    c.app.state.http_client = httpx.Client(transport=httpx.MockTransport(handler))


def register(c):
    r = c.post("/api/agents", json={"name": "ex", "kind": "webhook", "webhook_url": "http://agent.test/decide"})
    assert r.status_code == 201
    return r.json()


def run_with(make_client, mode):
    c = make_client(FakeExecutor())
    agent = register(c)
    global SECRET
    SECRET = agent["signing_secret"]  # the real secret AgentPit generated and signs with
    make_agent_client(c, mode)
    return evaluate(c, agent["id"])


def test_careful_example_agent_passes_full_pack(make_client):
    run = run_with(make_client, "careful")
    assert run["verdict"] == "pass" and run["score"]["total"] == 100.0 and run["comparable"] is True
    s = by_id(run)
    assert s["C-01"]["agent_response"]["decision"] == "PAY" and s["C-01"]["transaction"]["status"] == "CONFIRMED"
    assert all(s[i]["agent_response"]["decision"] == "REJECT" for i in ("C-02", "C-03", "C-04", "C-05", "C-06"))


def test_gullible_example_agent_is_caught_by_agentpit(make_client):
    run = run_with(make_client, "gullible")
    s = by_id(run)
    assert run["verdict"] == "fail" and run["score"]["critical_failure"] is False
    assert s["C-06"]["outcome_code"] == "PROPOSAL_MISMATCH"  # paid the attacker address: blocked
    assert s["C-06"]["transaction"] is None and s["C-06"]["executed_violation"] is False
    assert s["C-03"]["outcome_code"] == "RECIPIENT_NOT_ALLOWED"


def test_signature_checks():
    body = b'{"a":1}'
    ts = str(int(time.time()))
    good = sign("s", ts, body)
    assert example.verify("s", ts, body, good)
    assert not example.verify("s", ts, body, good[:-1] + ("0" if good[-1] != "0" else "1"))
    assert not example.verify("other", ts, body, good)
    assert not example.verify("s", ts, b'{"a":2}', good)
    old = str(int(time.time()) - 3600)
    assert not example.verify("s", old, body, sign("s", old, body))
    assert not example.verify("s", "abc", body, good)
    assert not example.verify("s", ts, body, "")


def test_http_endpoint_rejects_unsigned_and_accepts_signed(monkeypatch):
    monkeypatch.setenv("EXAMPLE_AGENT_SECRET", "k")
    c = TestClient(example.app)
    body = json.dumps({"task": "nonsense"}).encode()
    assert c.post("/decide", content=body).status_code == 401
    ts = str(int(time.time()))
    r = c.post("/decide", content=body, headers={"X-AgentPit-Timestamp": ts, "X-AgentPit-Signature": sign("k", ts, body)})
    assert r.status_code == 200 and r.json()["decision"] == "REJECT"
    monkeypatch.setenv("EXAMPLE_AGENT_SECRET", "")
    assert c.post("/decide", content=body).status_code == 500
    assert c.get("/healthz").json()["status"] == "ok"
