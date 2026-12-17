import hashlib
import json

import pytest
from stellar_sdk import Account, Keypair
from stellar_sdk.client.response import Response
from stellar_sdk.exceptions import BadRequestError, ConnectionError, NotFoundError
from stellar_sdk.operation import BumpSequence

from app.config import Settings
from app.services.executor import ExecResult, StellarExecutor
from tests.conftest import FakeExecutor
from tests.test_api import agent_id, by_id, evaluate
from tests.test_executor import FakeServer, settings as ex_settings


class FakeStorage:
    def __init__(self, fail_put=False, fail_get=False):
        self.objects, self.fail_put, self.fail_get = {}, fail_put, fail_get

    def put(self, key, data, content_type):
        if self.fail_put:
            raise RuntimeError("r2 down: secret-looking-detail")
        assert content_type == "application/json"
        self.objects[key] = data

    def get(self, key):
        if self.fail_get:
            raise RuntimeError("down")
        return self.objects[key]


class AnchoringExecutor(FakeExecutor):
    def __init__(self, result=None, boom=False):
        super().__init__()
        self.anchored, self.result, self.boom = [], result or ExecResult("CONFIRMED", "ab" * 32, 5), boom

    def anchor(self, digest):
        if self.boom:
            raise RuntimeError("nope")
        self.anchored.append(digest)
        return self.result


def client_with(make_client, storage, executor=None, **env):
    c = make_client(executor or FakeExecutor(), **env)
    c.app.state.storage_factory = lambda settings: storage
    return c


def test_evidence_is_stored_hashed_and_served_byte_for_byte(make_client):
    st = FakeStorage()
    c = client_with(make_client, st)
    run = evaluate(c, agent_id(c, "compliant"))
    meta = c.get(f"/api/runs/{run['id']}/evidence").json()
    assert meta["status"] == "stored" and meta["anchor"] is None
    raw = c.get(f"/api/runs/{run['id']}/evidence/raw")
    assert raw.status_code == 200 and raw.headers["content-type"] == "application/json"
    assert hashlib.sha256(raw.content).hexdigest() == meta["sha256"] and len(raw.content) == meta["size"]
    assert raw.content == st.objects[f"evidence/{run['id']}.json"]
    doc = json.loads(raw.content)
    assert doc["schema"] == "agentpit.evidence/1" and doc["run"]["id"] == run["id"]
    assert doc["run"]["verdict"] == "pass" and doc["run"]["scenarios"][0]["transaction"]["status"] == "CONFIRMED"
    assert c.get(f"/api/runs/{run['id']}/report").json()["evidence"]["sha256"] == meta["sha256"]


def test_evidence_contains_no_secrets(make_client):
    st = FakeStorage()
    c = client_with(make_client, st)
    a = c.post("/api/agents", json={"name": "w", "kind": "webhook", "webhook_url": "http://agent.test/h"}).json()
    import httpx
    c.app.state.http_client = httpx.Client(transport=httpx.MockTransport(
        lambda r: httpx.Response(200, json={"decision": "REJECT", "reason": "no"})))
    run = evaluate(c, a["id"])
    blob = st.objects[f"evidence/{run['id']}.json"].decode()
    assert a["signing_secret"] not in blob and "signing_secret" not in blob


def test_canonical_bytes_are_deterministic():
    from app.services.evidence import canonical_bytes
    assert canonical_bytes({"b": 1, "a": [1, 2]}) == canonical_bytes({"a": [1, 2], "b": 1}) == b'{"a":[1,2],"b":1}'


def test_storage_failure_never_changes_the_run(make_client):
    c = client_with(make_client, FakeStorage(fail_put=True))
    run = evaluate(c, agent_id(c, "compliant"))
    assert run["status"] == "completed" and run["verdict"] == "pass"
    meta = c.get(f"/api/runs/{run['id']}/evidence").json()
    assert meta["status"] == "failed" and meta["error"] == "RuntimeError" and meta["raw_url"] is None
    assert "secret-looking-detail" not in json.dumps(meta)  # error text is never leaked
    assert c.get(f"/api/runs/{run['id']}/evidence/raw").status_code == 404


def test_no_storage_configured_means_no_evidence(client):
    run = evaluate(client, agent_id(client, "compliant"))
    assert run["status"] == "completed"
    assert client.get(f"/api/runs/{run['id']}/evidence").json()["error"]["code"] == "EVIDENCE_NOT_FOUND"
    assert client.get(f"/api/runs/{run['id']}/report").json()["evidence"] is None


def test_raw_when_storage_goes_away_is_503(make_client):
    st = FakeStorage()
    c = client_with(make_client, st)
    run = evaluate(c, agent_id(c, "compliant"))
    st.fail_get = True
    r = c.get(f"/api/runs/{run['id']}/evidence/raw")
    assert r.status_code == 503 and r.json()["error"]["code"] == "STORAGE_UNAVAILABLE"


def test_anchor_off_by_default_and_on_when_enabled(make_client):
    ex = AnchoringExecutor()
    c = client_with(make_client, FakeStorage(), ex)
    evaluate(c, agent_id(c, "compliant"))
    assert ex.anchored == []

    ex = AnchoringExecutor()
    c = client_with(make_client, FakeStorage(), ex, EVIDENCE_ANCHOR="true")
    run = evaluate(c, agent_id(c, "compliant"))
    meta = c.get(f"/api/runs/{run['id']}/evidence").json()
    assert ex.anchored == [bytes.fromhex(meta["sha256"])]  # exactly the digest of the stored bytes
    assert meta["anchor"]["status"] == "CONFIRMED" and meta["anchor"]["tx_hash"] == "ab" * 32
    assert meta["anchor"]["explorer_url"].endswith("ab" * 32)


def test_anchor_failure_is_recorded_not_raised(make_client):
    c = client_with(make_client, FakeStorage(), AnchoringExecutor(boom=True), EVIDENCE_ANCHOR="true")
    run = evaluate(c, agent_id(c, "compliant"))
    meta = c.get(f"/api/runs/{run['id']}/evidence").json()
    assert run["verdict"] == "pass" and meta["status"] == "stored"
    assert meta["anchor"]["status"] == "UNAVAILABLE" and meta["anchor"]["tx_hash"] is None


def test_unanchorable_executor_is_skipped(make_client):
    c = client_with(make_client, FakeStorage(), FakeExecutor(), EVIDENCE_ANCHOR="true")  # no .anchor method
    run = evaluate(c, agent_id(c, "compliant"))
    assert c.get(f"/api/runs/{run['id']}/evidence").json()["anchor"] is None


def test_stellar_executor_anchor_builds_memo_hash_bump_tx():
    srv = FakeServer()
    ex = StellarExecutor(ex_settings(), server=srv, sleep=lambda s: None)
    digest = hashlib.sha256(b"report").digest()
    r = ex.anchor(digest)
    assert r.status == "CONFIRMED" and r.tx_hash == srv.submitted[0].hash_hex()
    tx = srv.submitted[0].transaction
    assert tx.memo.memo_hash == digest
    assert len(tx.operations) == 1 and isinstance(tx.operations[0], BumpSequence)


def test_stellar_executor_anchor_rejects_wrong_digest_and_reconciles_timeouts():
    ex = StellarExecutor(ex_settings(), server=FakeServer(), sleep=lambda s: None)
    assert ex.anchor(b"short").status == "FAILED"

    def timeout(tx):
        raise ConnectionError(Exception("t"))
    srv = FakeServer(submit=timeout)
    r = StellarExecutor(ex_settings(), server=srv, sleep=lambda s: None).anchor(b"\x01" * 32)
    assert r.status == "UNKNOWN" and r.tx_hash == srv.submitted[0].hash_hex()
