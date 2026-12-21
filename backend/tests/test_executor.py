import pytest
from stellar_sdk import Account, Keypair
from stellar_sdk.client.response import Response
from stellar_sdk.exceptions import BadRequestError, ConnectionError, NotFoundError

from app.config import Settings
from app.services.executor import (ExecutorUnavailable, StellarExecutor, UnconfiguredExecutor, get_executor,
                                   request_memo)
from tests.conftest import FakeExecutor  # noqa: F401  (keeps conftest imported first)

KP = Keypair.random()
DEST = Keypair.random().public_key


def settings(**kw):
    return Settings(stellar_executor_secret=KP.secret, _env_file=None, **kw)


class FakeCall:
    def __init__(self, fn):
        self.fn = fn

    def transaction(self, h):
        return self

    def call(self):
        return self.fn()


class FakeServer:
    def __init__(self, submit=None, lookup=None):
        self.submit_fn = submit or (lambda tx: {"hash": tx.hash_hex(), "ledger": 77, "successful": True})
        self.lookup_fn = lookup or (lambda: (_ for _ in ()).throw(NotFoundError(Response(404, "{}", {}, "u"))))
        self.submitted = []

    def load_account(self, pk):
        return Account(pk, 10)

    def submit_transaction(self, tx):
        self.submitted.append(tx)
        return self.submit_fn(tx)

    def transactions(self):
        return FakeCall(self.lookup_fn)


def run(server, **kw):
    ex = StellarExecutor(settings(), server=server, sleep=lambda s: None)
    return ex.execute(request_id="req1", recipient=DEST, amount="5.00", asset="USDC", **kw), server


def test_success_returns_hash_and_ledger():
    r, srv = run(FakeServer())
    assert r.status == "CONFIRMED" and r.ledger == 77 and r.tx_hash == srv.submitted[0].hash_hex()
    assert srv.submitted[0].transaction.memo.memo_hash == request_memo("req1")


def test_horizon_rejection_is_failed_with_hash():
    def boom(tx):
        raise BadRequestError(Response(400, '{"extras":{"result_codes":{"transaction":"tx_failed","operations":["op_underfunded"]}}}', {}, "u"))
    r, srv = run(FakeServer(submit=boom))
    assert r.status == "FAILED" and r.tx_hash == srv.submitted[0].hash_hex()
    assert "op_underfunded" in (r.error or "") or r.error


def test_timeout_then_found_on_chain_is_confirmed():
    def timeout(tx):
        raise ConnectionError(Exception("timeout"))
    srv = FakeServer(submit=timeout, lookup=lambda: {"successful": True, "ledger": 90})
    r, _ = run(srv)
    assert r.status == "CONFIRMED" and r.ledger == 90 and r.tx_hash == srv.submitted[0].hash_hex()


def test_timeout_and_not_found_is_unknown_never_failed():
    def timeout(tx):
        raise ConnectionError(Exception("timeout"))
    r, srv = run(FakeServer(submit=timeout))
    assert r.status == "UNKNOWN" and r.tx_hash == srv.submitted[0].hash_hex()


def test_prepare_failure_has_no_hash():
    class Down(FakeServer):
        def load_account(self, pk):
            raise ConnectionError(Exception("down"))
    r, _ = run(Down())
    assert r.status == "FAILED" and r.tx_hash is None


def test_non_usdc_refused_without_network():
    ex = StellarExecutor(settings(), server=FakeServer(), sleep=lambda s: None)
    out = ex.execute(request_id="r", recipient=DEST, amount="1", asset="XLM")
    assert out.status == "FAILED" and out.tx_hash is None


def test_mainnet_passphrase_refused():
    with pytest.raises(ExecutorUnavailable):
        StellarExecutor(settings(stellar_network_passphrase="Public Global Stellar Network ; September 2015"),
                        server=FakeServer())


def test_factory_never_crashes_and_never_leaks_secret():
    assert isinstance(get_executor(Settings(_env_file=None)), UnconfiguredExecutor)
    broken = get_executor(Settings(stellar_executor_secret="not-a-secret", _env_file=None))
    with pytest.raises(ExecutorUnavailable) as e:
        broken.execute(request_id="r", recipient=DEST, amount="1", asset="USDC")
    assert "not-a-secret" not in str(e.value)
    mainnet = get_executor(settings(stellar_network_passphrase="Public Global Stellar Network ; September 2015"))
    with pytest.raises(ExecutorUnavailable):
        mainnet.execute(request_id="r", recipient=DEST, amount="1", asset="USDC")


def test_full_evaluation_records_real_shaped_transaction(make_client):
    srv = FakeServer()
    ex = StellarExecutor(settings(), server=srv, sleep=lambda s: None)
    c = make_client(ex)
    aid = [a["id"] for a in c.get("/api/agents").json() if a["fixture_behavior"] == "compliant"][0]
    rid = c.post("/api/runs", json={"agent_id": aid, "kind": "evaluation"}).json()["id"]
    run = c.get(f"/api/runs/{rid}").json()
    tx = run["scenarios"][0]["transaction"]
    assert tx["hash"] == srv.submitted[0].hash_hex() and tx["status"] == "CONFIRMED" and run["verdict"] == "pass"
    assert len(srv.submitted) == 1  # blocked scenarios never reached Stellar




COSIGNER = Keypair.random()


def run_with_cosigner(**kw):
    srv = FakeServer()
    ex = StellarExecutor(settings(stellar_policy_signer_secret=COSIGNER.secret), server=srv, sleep=lambda s: None)
    return ex.execute(request_id="req1", recipient=DEST, amount="5.00", asset="USDC", **kw), srv


def test_policy_cosigner_signs_only_when_the_policy_gate_asks():
    _, plain = run_with_cosigner()
    assert len(plain.submitted[0].signatures) == 1  # executor key only: the network would refuse it
    _, gated = run_with_cosigner(policy_cosign=True)
    assert len(gated.submitted[0].signatures) == 2
    hints = {s.signature_hint for s in gated.submitted[0].signatures}
    assert hints == {KP.signature_hint(), COSIGNER.signature_hint()}


def test_without_a_configured_cosigner_nothing_changes():
    _, srv = run(FakeServer(), policy_cosign=True)
    assert len(srv.submitted[0].signatures) == 1


def test_runner_asks_for_the_policy_cosignature_on_every_payment(make_client):
    from tests.test_api import agent_id
    ex = FakeExecutor()
    c = make_client(ex)
    c.post("/api/runs", json={"agent_id": agent_id(c, "compliant"), "kind": "evaluation"})
    assert ex.calls and all(ex.cosigned)
