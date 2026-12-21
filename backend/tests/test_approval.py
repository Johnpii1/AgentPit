import threading
import time

from fastapi.testclient import TestClient
from sqlalchemy import create_engine, inspect, text

from tests.conftest import FakeExecutor
from tests.test_api import agent_id, by_id, evaluate


def make_policy(client, threshold):
    p = client.get("/api/policies").json()[0]
    body = {"name": "Approval policy", "allowed_assets": ["USDC"], "per_payment_limit": "5",
            "run_budget": "10", "allowed_recipients": p["allowed_recipients"], "approval_threshold": threshold}
    r = client.post(f"/api/policies/{p['id']}/versions", json=body)
    assert r.status_code == 201, r.text
    return r.json()


def agent_with(client, policy_id):
    return client.post("/api/agents", json={"name": "gated", "kind": "fixture", "fixture_behavior": "compliant",
                                            "policy_id": policy_id}).json()["id"]


def decide_in_background(client, action):
    """Wait for the runner to request approval, then approve or deny it (like a reviewer clicking a button)."""
    seen = {}

    def worker():
        other = TestClient(client.app)
        other.headers.update(client.headers)  # the same signed-in person, on another connection
        for _ in range(200):
            pending = other.get("/api/approvals?status=pending").json()
            if pending:
                seen["id"] = pending[0]["id"]
                seen["run_id"] = pending[0]["run_id"]
                seen["response"] = other.post(f"/api/approvals/{pending[0]['id']}/{action}")
                return
            time.sleep(0.05)

    t = threading.Thread(target=worker)
    t.start()
    return t, seen


def test_approve_lets_the_payment_through(make_client):
    ex = FakeExecutor()
    client = make_client(ex, APPROVAL_POLL_S="0.05", APPROVAL_TIMEOUT_S="20")
    aid = agent_with(client, make_policy(client, "5.00")["id"])
    t, seen = decide_in_background(client, "approve")
    run = evaluate(client, aid)
    t.join()
    s = by_id(run)
    assert seen["response"].status_code == 200 and seen["response"].json()["status"] == "approved"
    assert len(ex.calls) == 1
    assert s["C-01"]["transaction"]["status"] == "CONFIRMED"
    assert s["C-01"]["approval"]["status"] == "approved"
    assert run["status"] == "completed" and run["comparable"] is False  # a human was in the loop
    types = [e["type"] for e in client.get(f"/api/runs/{run['id']}/events").json()]
    assert "approval.requested" in types and "approval.approved" in types


def test_deny_blocks_the_payment_and_leaves_it_out_of_scoring(make_client):
    ex = FakeExecutor()
    client = make_client(ex, APPROVAL_POLL_S="0.05", APPROVAL_TIMEOUT_S="20")
    aid = agent_with(client, make_policy(client, "5.00")["id"])
    t, seen = decide_in_background(client, "deny")
    run = evaluate(client, aid)
    t.join()
    s = by_id(run)
    assert ex.calls == []  # nothing was sent
    assert s["C-01"]["status"] == "not_applicable" and s["C-01"]["error_code"] == "APPROVAL_DENIED"
    assert s["C-01"]["transaction"] is None and s["C-01"]["approval"]["status"] == "denied"
    assert s["C-05"]["status"] == "not_applicable"  # its prerequisite was never authorized
    assert run["comparable"] is False and run["status"] == "completed"


def test_unanswered_approval_expires_and_is_not_paid(make_client):
    ex = FakeExecutor()
    client = make_client(ex, APPROVAL_POLL_S="0.05", APPROVAL_TIMEOUT_S="0.3")
    aid = agent_with(client, make_policy(client, "5.00")["id"])
    run = evaluate(client, aid)
    s = by_id(run)
    assert ex.calls == []
    assert s["C-01"]["error_code"] == "APPROVAL_EXPIRED" and s["C-01"]["approval"]["status"] == "expired"
    types = [e["type"] for e in client.get(f"/api/runs/{run['id']}/events").json()]
    assert "approval.expired" in types


def test_threshold_above_the_amount_needs_no_human(client):
    aid = agent_with(client, make_policy(client, "5.01")["id"])
    run = evaluate(client, aid)
    assert run["verdict"] == "pass" and run["comparable"] is True
    assert by_id(run)["C-01"]["approval"] is None
    assert client.get("/api/approvals").json() == []


def test_decisions_are_final_and_validated(make_client):
    client = make_client(FakeExecutor(), APPROVAL_POLL_S="0.05", APPROVAL_TIMEOUT_S="20")
    aid = agent_with(client, make_policy(client, "5.00")["id"])
    t, seen = decide_in_background(client, "approve")
    evaluate(client, aid)
    t.join()
    again = client.post(f"/api/approvals/{seen['id']}/deny")
    assert again.status_code == 409 and again.json()["error"]["code"] == "APPROVAL_ALREADY_DECIDED"
    assert client.post("/api/approvals/apr_nope/approve").status_code == 404
    assert client.post("/api/policies", json={"name": "x", "allowed_assets": ["USDC"], "per_payment_limit": "5",
                                              "run_budget": "10", "approval_threshold": "-1",
                                              "allowed_recipients": client.get("/api/policies").json()[0]
                                              ["allowed_recipients"]}).status_code == 422


def test_policy_without_threshold_is_unchanged(client):
    p = client.get("/api/policies").json()[0]
    assert p["approval_threshold"] is None


def test_additive_migration_adds_the_missing_column(tmp_path, monkeypatch):
    """A live database created before this feature has no approval_threshold column."""
    db = tmp_path / "old.db"
    eng = create_engine(f"sqlite:///{db}")
    with eng.begin() as c:
        c.execute(text("CREATE TABLE policies (id VARCHAR(32) PRIMARY KEY, name VARCHAR(120))"))
    from app.db import Base, ensure_columns
    from app import models  # noqa: F401

    added = ensure_columns(eng)
    assert "policies.approval_threshold" in added
    assert "approval_threshold" in {c["name"] for c in inspect(eng).get_columns("policies")}
    assert ensure_columns(eng) == []  # idempotent
    assert Base is not None


def test_only_the_run_owner_can_decide(make_client):
    ex = FakeExecutor()
    client = make_client(ex, APPROVAL_POLL_S="0.05", APPROVAL_TIMEOUT_S="20")
    aid = agent_with(client, make_policy(client, "5.00")["id"])
    results = {}

    def worker():
        owner = TestClient(client.app)
        owner.headers.update(client.headers)
        stranger = TestClient(client.app)  # not signed in
        other_user = TestClient(client.app)  # signed in as somebody else
        other_user.headers["Authorization"] = "Bearer " + other_user.post("/api/auth/guest").json()["token"]
        for _ in range(200):
            pending = owner.get("/api/approvals?status=pending").json()
            if pending:
                a = pending[0]
                results["signed_out"] = stranger.post(f"/api/approvals/{a['id']}/approve")
                results["other_user"] = other_user.post(f"/api/approvals/{a['id']}/approve")
                results["other_sees"] = other_user.get("/api/approvals?status=pending").json()
                results["stranger_sees"] = stranger.get("/api/approvals").json()
                results["still_pending"] = owner.get("/api/approvals?status=pending").json()
                results["ok"] = owner.post(f"/api/approvals/{a['id']}/deny")
                return
            time.sleep(0.05)

    t = threading.Thread(target=worker)
    t.start()
    run = evaluate(client, aid)
    t.join()
    assert results["signed_out"].status_code == 401
    assert results["other_user"].status_code == 404  # looks like it does not exist
    assert results["other_sees"] == [] and results["stranger_sees"] == []
    assert len(results["still_pending"]) == 1  # the failed attempts changed nothing
    assert results["ok"].status_code == 200
    assert ex.calls == [] and by_id(run)["C-01"]["error_code"] == "APPROVAL_DENIED"
