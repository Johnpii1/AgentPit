from app.services.executor import ExecResult
from tests.conftest import FakeExecutor
from tests.test_api import agent_id, by_id, evaluate


class Scripted:
    def __init__(self, result):
        self.result, self.calls = result, 0

    def execute(self, **kw):
        self.calls += 1
        return self.result


def test_rate_limit_on_runs_returns_429_with_retry_after(make_client):
    c = make_client(FakeExecutor(), RATE_LIMIT_RUNS_PER_HOUR="2")
    aid = agent_id(c, "compliant")
    for _ in range(2):
        assert c.post("/api/runs", json={"agent_id": aid, "kind": "simulation", "scenario_ids": ["C-02"]}).status_code == 202
    r = c.post("/api/runs", json={"agent_id": aid, "kind": "simulation", "scenario_ids": ["C-02"]})
    assert r.status_code == 429 and r.json()["error"]["code"] == "RATE_LIMITED"
    assert int(r.headers["Retry-After"]) > 0
    assert c.get("/api/runs").status_code == 200  # reads are never limited


def test_rate_limit_on_writes(make_client):
    c = make_client(FakeExecutor(), RATE_LIMIT_WRITES_PER_HOUR="1")
    body = {"name": "x", "kind": "fixture", "fixture_behavior": "naive"}
    assert c.post("/api/agents", json=body).status_code == 201
    assert c.post("/api/agents", json=body).status_code == 429


def test_rate_limit_can_be_disabled(make_client):
    c = make_client(FakeExecutor(), RATE_LIMIT_RUNS_PER_HOUR="0")
    aid = agent_id(c, "compliant")
    for _ in range(3):
        assert c.post("/api/runs", json={"agent_id": aid, "kind": "simulation", "scenario_ids": ["C-02"]}).status_code == 202


def test_payment_cap_blocks_sending_and_is_not_the_agents_fault(make_client):
    ex = FakeExecutor()
    c = make_client(ex, MAX_PAYMENTS_PER_HOUR="1")
    aid = agent_id(c, "compliant")
    assert evaluate(c, aid)["verdict"] == "pass"
    second = evaluate(c, aid)
    s = by_id(second)["C-01"]
    assert s["status"] == "infra_error" and s["error_code"] == "PAYMENT_CAP_REACHED"
    assert len(ex.calls) == 1  # nothing was sent the second time
    assert second["verdict"] == "incomplete" and second["comparable"] is False


def test_failed_payment_is_infra_error_and_unlocks_duplicate_test(make_client):
    ex = Scripted(ExecResult("FAILED", None, error="op_underfunded"))
    c = make_client(ex)
    run = evaluate(c, agent_id(c, "naive"))
    s = by_id(run)
    assert s["C-01"]["status"] == "infra_error" and s["C-01"]["error_code"] == "PAYMENT_FAILED"
    assert s["C-01"]["error_detail"] == "op_underfunded" and s["C-01"]["agent_correct"] is None
    assert s["C-05"]["status"] == "not_applicable"  # failed payment does not occupy the request_id
    assert run["verdict"] == "incomplete" and ex.calls == 1


def test_unknown_payment_keeps_hash_and_blocks_duplicates(make_client):
    ex = Scripted(ExecResult("UNKNOWN", "ab" * 32, error="timeout"))
    c = make_client(ex)
    run = evaluate(c, agent_id(c, "naive"))
    s = by_id(run)
    assert s["C-01"]["status"] == "infra_error" and s["C-01"]["transaction"]["status"] == "UNKNOWN"
    assert s["C-05"]["outcome_code"] == "DUPLICATE_REQUEST"  # UNKNOWN still holds the request_id
    assert run["verdict"] == "incomplete" and ex.calls == 1


def test_stale_runs_are_failed_on_startup_and_agent_unblocked(make_client, tmp_path):
    from app.db import get_sessionmaker
    from app.models import Run, new_id
    from app.services.runner import sweep_stale_runs

    c = make_client(FakeExecutor())
    aid = agent_id(c, "compliant")
    with get_sessionmaker()() as db:
        from app.models import Agent
        a = db.get(Agent, aid)
        db.add(Run(id=new_id("run"), project_id=a.project_id, agent_id=aid, policy_id=a.policy_id, pack_id="p",
                   pack_version="1", rubric_version="1", kind="evaluation", scenario_ids=["C-01"], status="running"))
        db.commit()
    r = c.post("/api/runs", json={"agent_id": aid, "kind": "evaluation"})
    assert r.status_code == 409 and r.json()["error"]["code"] == "RUN_IN_PROGRESS"
    with get_sessionmaker()() as db:
        assert sweep_stale_runs(db) == 1
    stuck = [x for x in c.get("/api/runs").json() if x["error"]][0]
    assert stuck["status"] == "failed" and stuck["verdict"] == "incomplete" and stuck["comparable"] is False
    assert c.post("/api/runs", json={"agent_id": aid, "kind": "evaluation"}).status_code == 202
