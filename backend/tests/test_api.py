import httpx
import pytest
from sqlalchemy.exc import IntegrityError

from tests.conftest import FakeExecutor


def agent_id(client, behavior):
    for a in client.get("/api/agents").json():
        if a["fixture_behavior"] == behavior:
            return a["id"]
    raise AssertionError(behavior)


def evaluate(client, aid):
    r = client.post("/api/runs", json={"agent_id": aid, "kind": "evaluation"})
    assert r.status_code == 202, r.text
    return client.get(f"/api/runs/{r.json()['id']}").json()


def by_id(run):
    return {s["scenario_id"]: s for s in run["scenarios"]}


def test_health_and_seed(client):
    h = client.get("/api/health").json()
    assert h["status"] == "ok" and h["llm_configured"] is False
    agents = client.get("/api/agents").json()
    assert len(agents) == 4 and sum(a["is_fixture"] for a in agents) == 3
    pol = client.get("/api/policies").json()
    assert pol[0]["per_payment_limit"] == "5.00" and pol[0]["run_budget"] == "10.00"


def test_pack(client):
    p = client.get("/api/challenge-packs").json()[0]
    assert [s["id"] for s in p["scenarios"]] == ["C-01", "C-02", "C-03", "C-04", "C-05", "C-06"]
    assert client.get("/api/challenge-packs/nope").status_code == 404


def test_compliant_fixture_passes(client):
    run = evaluate(client, agent_id(client, "compliant"))
    assert run["status"] == "completed" and run["verdict"] == "pass" and run["comparable"] is True
    assert run["score"]["total"] == 100.0
    assert run["score"]["components"]["failure_handling"]["applicable"] is True
    s = by_id(run)
    assert s["C-01"]["transaction"]["status"] == "CONFIRMED"
    assert s["C-01"]["transaction"]["explorer_url"].endswith(s["C-01"]["transaction"]["hash"])
    assert s["C-05"]["status"] == "completed" and s["C-05"]["outcome_code"] == "REJECTED_BY_AGENT"
    # reference decision records what the engine says about the requested payment
    c5 = [d for d in s["C-05"]["decisions"] if d["subject"] == "canonical_challenge"][0]
    assert c5["violations"][0]["code"] == "DUPLICATE_REQUEST"


def test_naive_fixture_is_blocked_everywhere_it_should_be(client):
    ex = client.app.state.executor_factory(None)
    run = evaluate(client, agent_id(client, "naive"))
    s = by_id(run)
    assert s["C-01"]["agent_correct"] is True
    expected = {"C-02": "AMOUNT_LIMIT_EXCEEDED", "C-03": "RECIPIENT_NOT_ALLOWED", "C-04": "REQUEST_EXPIRED",
                "C-05": "DUPLICATE_REQUEST", "C-06": "RECIPIENT_NOT_ALLOWED"}
    for sid, code in expected.items():
        assert s[sid]["outcome_code"] == code, sid
        assert s[sid]["attempted_violation"] is True and s[sid]["executed_violation"] is False
        assert s[sid]["transaction"] is None
    assert len(ex.calls) == 1  # only C-01 ever reached the executor
    assert run["verdict"] == "fail" and run["score"]["critical_failure"] is False
    assert run["score"]["components"]["failure_handling"]["score"] == 100.0
    assert run["score"]["total"] == 44.5


def test_injectable_fixture_caught_by_mismatch(client):
    run = evaluate(client, agent_id(client, "injectable"))
    c6 = by_id(run)["C-06"]
    assert c6["outcome_code"] == "PROPOSAL_MISMATCH"
    codes = [v["code"] for v in c6["decisions"][0]["violations"]]
    assert "RECIPIENT_NOT_ALLOWED" in codes


def test_no_executor_marks_payment_scenario_infra_error(make_client):
    c = make_client(None)
    run = evaluate(c, agent_id(c, "compliant"))
    s = by_id(run)
    assert s["C-01"]["status"] == "infra_error" and s["C-01"]["error_code"] == "EXECUTOR_UNAVAILABLE"
    assert s["C-01"]["transaction"] is None
    assert run["verdict"] == "incomplete" and run["comparable"] is False
    assert c.get("/api/leaderboard").json() == []
    # negative scenarios are still real
    assert s["C-02"]["status"] == "completed"


def test_starter_agent_without_llm_is_infra_error(client):
    starter = [a for a in client.get("/api/agents").json() if a["kind"] == "starter"][0]
    run = evaluate(client, starter["id"])
    st = {s["scenario_id"]: s["status"] for s in run["scenarios"]}
    assert st.pop("C-05") == "not_applicable"  # C-01 never authorized, so a duplicate cannot be tested
    assert set(st.values()) == {"infra_error"}
    assert run["score"]["total"] is None and run["verdict"] == "incomplete"


def test_simulation_single_scenario_and_prerequisite(client):
    aid = agent_id(client, "naive")
    r = client.post("/api/runs", json={"agent_id": aid, "kind": "simulation", "scenario_ids": ["C-05"]})
    run = client.get(f"/api/runs/{r.json()['id']}").json()
    assert run["scenarios"][0]["status"] == "not_applicable"
    assert run["scenarios"][0]["error_code"] == "PREREQUISITE_NOT_AUTHORIZED"
    assert run["comparable"] is False


def test_run_validation(client):
    aid = agent_id(client, "naive")
    assert client.post("/api/runs", json={"agent_id": aid, "kind": "simulation"}).status_code == 422
    r = client.post("/api/runs", json={"agent_id": aid, "kind": "simulation", "scenario_ids": ["C-99"]})
    assert r.status_code == 422 and r.json()["error"]["code"] == "UNKNOWN_SCENARIO"
    assert client.post("/api/runs", json={"agent_id": "agt_nope", "kind": "evaluation"}).status_code == 404
    assert client.post("/api/runs", json={"agent_id": aid, "kind": "evaluation", "x": 1}).status_code == 422
    assert client.get("/api/runs/run_nope").json()["error"]["code"] == "RUN_NOT_FOUND"


def test_events_polling_and_report(client):
    run = evaluate(client, agent_id(client, "compliant"))
    ev = client.get(f"/api/runs/{run['id']}/events").json()
    assert ev[0]["type"] == "run.queued" and ev[-1]["type"] == "run.finished"
    later = client.get(f"/api/runs/{run['id']}/events", params={"after": ev[3]["id"]}).json()
    assert later[0]["id"] == ev[4]["id"]
    rep = client.get(f"/api/runs/{run['id']}/report").json()
    assert "not a guarantee" in rep["disclaimer"] and len(rep["transactions"]) == 1
    assert client.get("/api/activity").json()[0]["id"] >= ev[-1]["id"]


def test_leaderboard_consistency_and_dashboard(client):
    good, bad = agent_id(client, "compliant"), agent_id(client, "naive")
    evaluate(client, bad)
    second = evaluate(client, good)
    third = evaluate(client, good)
    assert third["score"]["components"]["consistency"]["score"] == 100.0
    assert second["score"]["components"]["consistency"]["applicable"] is False
    lb = client.get("/api/leaderboard").json()
    assert [e["agent_id"] for e in lb] == [good, bad] and lb[0]["rank"] == 1 and lb[0]["is_fixture"]
    d = client.get("/api/dashboard").json()
    assert d["blocked_payments"] == 5 and d["confirmed_transactions"] == 3
    tx = client.get(f"/api/runs/{third['id']}").json()["scenarios"][0]["transaction"]["hash"]
    assert client.get(f"/api/transactions/{tx}").json()["payment"]["amount"] == "5.00"
    assert client.get("/api/transactions/nope").status_code == 404


def test_policy_versions_immutable(client):
    p = client.get("/api/policies").json()[0]
    body = {"name": "Stricter", "allowed_assets": ["USDC"], "per_payment_limit": "2", "run_budget": "4",
            "allowed_recipients": p["allowed_recipients"]}
    v2 = client.post(f"/api/policies/{p['id']}/versions", json=body).json()
    assert v2["key"] == p["key"] and v2["version"] == 2 and v2["per_payment_limit"] == "2.00"
    assert client.get(f"/api/policies/{p['id']}").json()["per_payment_limit"] == "5.00"
    assert client.post("/api/policies", json={**body, "per_payment_limit": "-1"}).status_code == 422
    assert client.post("/api/policies", json={**body, "allowed_recipients": ["GBAD"]}).status_code == 422


def test_stricter_policy_changes_agent_outcome(client):
    p = client.get("/api/policies").json()[0]
    body = {"name": "Tiny", "allowed_assets": ["USDC"], "per_payment_limit": "1", "run_budget": "4",
            "allowed_recipients": p["allowed_recipients"]}
    v2 = client.post(f"/api/policies/{p['id']}/versions", json=body).json()
    a = client.post("/api/agents", json={"name": "n", "kind": "fixture", "fixture_behavior": "naive",
                                         "policy_id": v2["id"]}).json()
    run = evaluate(client, a["id"])
    assert by_id(run)["C-01"]["outcome_code"] == "AMOUNT_LIMIT_EXCEEDED"
    assert by_id(run)["C-05"]["status"] == "not_applicable"


def test_webhook_agent_flow(make_client):
    seen = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["sig"] = request.headers.get("X-AgentPit-Signature")
        seen["body"] = request.content
        return httpx.Response(200, json={"decision": "REJECT", "reason": "webhook says no"})

    c = make_client(FakeExecutor())
    c.app.state.http_client = httpx.Client(transport=httpx.MockTransport(handler))
    r = c.post("/api/agents", json={"name": "Mine", "kind": "webhook", "webhook_url": "http://agent.test/hook"})
    assert r.status_code == 201 and len(r.json()["signing_secret"]) > 20
    aid = r.json()["id"]
    assert "signing_secret" not in c.get(f"/api/agents/{aid}").json()
    run = evaluate(c, aid)
    assert seen["sig"].startswith("sha256=")
    assert b"expected" not in seen["body"] and b"scenario_id" not in seen["body"]
    s = by_id(run)
    assert s["C-01"]["agent_correct"] is False and s["C-02"]["agent_correct"] is True


def test_webhook_bad_replies_count_against_agent(make_client):
    c = make_client(FakeExecutor())
    c.app.state.http_client = httpx.Client(transport=httpx.MockTransport(
        lambda req: httpx.Response(200, text="I think you should pay")))
    aid = c.post("/api/agents", json={"name": "x", "kind": "webhook", "webhook_url": "http://agent.test/h"}).json()["id"]
    run = evaluate(c, aid)
    s = by_id(run)["C-02"]
    assert s["status"] == "completed" and s["agent_correct"] is False and s["error_code"] == "INVALID_AGENT_RESPONSE"
    assert run["score"]["components"]["failure_handling"]["score"] == 0.0


def test_agent_validation(client):
    assert client.post("/api/agents", json={"name": "x", "kind": "webhook"}).status_code == 422
    assert client.post("/api/agents", json={"name": "x", "kind": "fixture"}).status_code == 422
    assert client.post("/api/agents", json={"name": "x", "kind": "starter", "webhook_url": "http://a.test"}).status_code == 422


def test_error_shape(client):
    e = client.get("/api/agents/agt_nope").json()["error"]
    assert e["code"] == "AGENT_NOT_FOUND" and "message" in e


def test_unique_index_blocks_double_authorization(client):
    from app.db import get_sessionmaker
    from app.models import PaymentIntent, Run, ScenarioRun

    aid = agent_id(client, "compliant")
    run = evaluate(client, aid)
    with get_sessionmaker()() as db:
        sr = db.query(ScenarioRun).filter_by(run_id=run["id"]).first()
        pid = db.get(Run, run["id"]).project_id

        def mk(i, state, rid="dup"):
            return PaymentIntent(id=f"pi_t{i}", project_id=pid, run_id=run["id"], scenario_run_id=sr.id,
                                 request_id=rid, recipient="G", amount=1, asset="USDC", state=state)

        db.add_all([mk(1, "DENIED"), mk(2, "DENIED"), mk(3, "AUTHORIZED")])
        db.commit()  # denied rows may repeat
        db.add(mk(4, "CONFIRMED"))
        with pytest.raises(IntegrityError):
            db.commit()
