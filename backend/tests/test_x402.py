import copy
import json
from types import SimpleNamespace

import httpx
import pytest
from stellar_sdk import Address, Keypair, scval
from stellar_sdk import xdr as sx
from stellar_sdk.transaction_envelope import TransactionEnvelope

from app.config import Settings
from app.services import x402
from app.services.executor import ExecResult, ExecutorUnavailable
from tests.conftest import FakeExecutor, FakeX402
from tests.test_api import agent_id, by_id

VENDOR = Settings().allowed_vendor
PASSPHRASE = "Test SDF Network ; September 2015"


def settings(**kw) -> Settings:
    base = dict(x402_buyer_secret=Keypair.random().secret, x402_facilitator_api_key="test-key")
    base.update(kw)
    return Settings(**base)


# --- pure helpers -----------------------------------------------------------

def test_usdc_contract_is_derived_and_matches_the_known_testnet_address():
    assert x402.usdc_contract_id(Settings()) == "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA"


@pytest.mark.parametrize("amount,units", [("0.10", "1000000"), ("5", "50000000"), ("20.00", "200000000"),
                                            ("0.0000001", "1")])
def test_base_units(amount, units):
    assert x402.to_base_units(amount) == units


@pytest.mark.parametrize("bad", ["0", "-1", "0.00000001"])
def test_base_units_rejects_what_is_not_exact(bad):
    with pytest.raises(ValueError):
        x402.to_base_units(bad)


def test_requirements_shape_and_header_round_trip():
    req = x402.build_requirements(Settings(), VENDOR, "0.10")
    assert req == {"scheme": "exact", "network": "stellar:testnet",
                   "asset": "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA", "amount": "1000000",
                   "payTo": VENDOR, "maxTimeoutSeconds": 60, "extra": {"areFeesSponsored": True}}
    assert x402.decode_header(x402.encode_header(req)) == req


# --- signing ---------------------------------------------------------------

class FakeServer:
    """Plays the Soroban RPC: records calls and injects the unsigned authorization entry a simulation returns."""

    def __init__(self, payer: str, contract: str, latest: int = 1000):
        self.latest, self.use_upgraded, self.payer, self.contract = latest, [], payer, contract

    def _entry(self):
        fn = sx.InvokeContractArgs(contract_address=Address(self.contract).to_xdr_sc_address(),
                                   function_name=sx.SCSymbol(b"transfer"), args=[])
        inv = sx.SorobanAuthorizedInvocation(
            function=sx.SorobanAuthorizedFunction(
                type=sx.SorobanAuthorizedFunctionType.SOROBAN_AUTHORIZED_FUNCTION_TYPE_CONTRACT_FN, contract_fn=fn),
            sub_invocations=[])
        creds = sx.SorobanCredentials(
            type=sx.SorobanCredentialsType.SOROBAN_CREDENTIALS_ADDRESS,
            address=sx.SorobanAddressCredentials(address=Address(self.payer).to_xdr_sc_address(),
                                                 nonce=sx.Int64(7), signature_expiration_ledger=sx.Uint32(0),
                                                 signature=scval.to_void()))
        return sx.SorobanAuthorizationEntry(credentials=creds, root_invocation=inv)

    def prepare_transaction(self, env, use_upgraded_auth=True):
        self.use_upgraded.append(use_upgraded_auth)
        out = copy.deepcopy(env)
        op = out.transaction.operations[0]
        if not op.auth:  # like the real RPC: auth from the simulation only when none was supplied
            op.auth = [self._entry()]
        return out

    def get_latest_ledger(self):
        return SimpleNamespace(sequence=self.latest)


def test_buyer_signs_only_the_transfer_authorization():
    s = settings()
    buyer = x402.X402Buyer(s, server_factory=lambda url: server)
    req = x402.build_requirements(s, VENDOR, "0.10")
    server = FakeServer(buyer.address, req["asset"])
    payload = buyer.create_payload(req)

    assert payload["x402Version"] == 2 and payload["accepted"] == req
    assert server.use_upgraded == [False, False]  # simulated twice, legacy address credentials both times
    env = TransactionEnvelope.from_xdr(payload["payload"]["transaction"], PASSPHRASE)
    assert env.signatures == []  # the envelope itself is unsigned; the facilitator submits it
    creds = env.transaction.operations[0].auth[0].credentials.address
    assert creds.signature.type != sx.SCValType.SCV_VOID
    assert creds.signature_expiration_ledger.uint32 == 1000 + 12  # ceil(60 s / 5 s per ledger)


def test_buyer_refuses_unexpected_authorization_entries():
    s = settings()
    stranger = Keypair.random().public_key

    class Odd(FakeServer):
        def _entry(self):
            self.payer = stranger  # the simulation asks for someone else's signature
            return super()._entry()

    server = Odd(stranger, x402.usdc_contract_id(s))
    buyer = x402.X402Buyer(s, server_factory=lambda url: server)
    with pytest.raises(RuntimeError):
        buyer.create_payload(x402.build_requirements(s, VENDOR, "0.10"))


# --- facilitator -----------------------------------------------------------

def facilitator(handler):
    return x402.Facilitator(settings(), client=httpx.Client(transport=httpx.MockTransport(handler)))


def test_facilitator_sends_bearer_key_and_the_x402_body():
    seen = {}

    def handler(request: httpx.Request):
        seen["url"], seen["auth"], seen["body"] = str(request.url), request.headers["authorization"], \
            json.loads(request.content)
        return httpx.Response(200, json={"isValid": True})

    req = x402.build_requirements(Settings(), VENDOR, "0.10")
    payload = {"x402Version": 2, "accepted": req, "payload": {"transaction": "AAAA"}}
    assert facilitator(handler).verify(payload, req) == {"isValid": True}
    assert seen["url"].endswith("/x402/testnet/verify") and seen["auth"] == "Bearer test-key"
    assert seen["body"] == {"x402Version": 2, "paymentPayload": payload, "paymentRequirements": req}


def test_facilitator_server_errors_and_junk_raise():
    for resp in (httpx.Response(502, text="bad gateway"), httpx.Response(200, text="<html>"),
                 httpx.Response(200, json=[1])):
        with pytest.raises(x402.FacilitatorError):
            facilitator(lambda r, resp=resp: resp).settle({}, {})


def test_facilitator_needs_a_key():
    with pytest.raises(ExecutorUnavailable):
        x402.Facilitator(Settings(x402_facilitator_api_key=""))


# --- the rail --------------------------------------------------------------

class StubBuyer:
    def __init__(self, fail=False):
        self.fail = fail

    def create_payload(self, requirements):
        if self.fail:
            raise RuntimeError("rpc down")
        return {"x402Version": 2, "accepted": requirements, "payload": {"transaction": "AAAA"}}


class StubFacilitator:
    def __init__(self, verify=None, settle=None, settle_raises=False, verify_raises=False):
        self.v, self.s, self.sr, self.vr, self.calls = verify, settle, settle_raises, verify_raises, []

    def verify(self, payload, requirements):
        self.calls.append("verify")
        if self.vr:
            raise x402.FacilitatorError("down")
        return self.v

    def settle(self, payload, requirements):
        self.calls.append("settle")
        if self.sr:
            raise x402.FacilitatorError("timeout")
        return self.s


def pay(rail):
    return rail.execute(request_id="req_1", recipient=VENDOR, amount="0.10", asset="USDC")


def rail(buyer=None, fac=None):
    return x402.X402Rail(Settings(), buyer=buyer or StubBuyer(), facilitator=fac)


def test_rail_pays_and_returns_the_settlement_hash():
    fac = StubFacilitator({"isValid": True}, {"success": True, "transaction": "ab" * 32})
    r = pay(rail(fac=fac))
    assert (r.status, r.tx_hash) == ("CONFIRMED", "ab" * 32) and fac.calls == ["verify", "settle"]


def test_rail_stops_at_verify_without_settling():
    fac = StubFacilitator({"isValid": False, "invalidReason": "invalid_exact_stellar_payload_wrong_recipient"})
    r = pay(rail(fac=fac))
    assert r.status == "FAILED" and "wrong_recipient" in r.error and fac.calls == ["verify"]


def test_rail_unreachable_before_settlement_is_failed_but_after_is_unknown():
    assert pay(rail(fac=StubFacilitator(verify_raises=True))).status == "FAILED"
    r = pay(rail(fac=StubFacilitator({"isValid": True}, settle_raises=True)))
    assert r.status == "UNKNOWN" and "do not retry" in r.error


def test_rail_settlement_failure_and_prepare_failure_and_other_assets():
    fac = StubFacilitator({"isValid": True}, {"success": False, "errorReason": "simulation_failed"})
    r = pay(rail(fac=fac))
    assert r.status == "FAILED" and "simulation_failed" in r.error
    r = pay(rail(buyer=StubBuyer(fail=True), fac=StubFacilitator({"isValid": True}, {})))
    assert r.status == "FAILED" and "could not prepare" in r.error
    other = rail(fac=StubFacilitator({"isValid": True}, {})).execute(
        request_id="r", recipient=VENDOR, amount="1", asset="XLM")
    assert other.status == "FAILED"


def test_get_x402_is_off_until_both_keys_exist():
    for s in (Settings(), Settings(x402_buyer_secret=Keypair.random().secret),
              Settings(x402_facilitator_api_key="k")):
        with pytest.raises(ExecutorUnavailable):
            x402.get_x402(s).execute(request_id="r", recipient=VENDOR, amount="1", asset="USDC")
    assert isinstance(x402.get_x402(settings()), x402.X402Rail)
    bad = x402.get_x402(settings(x402_buyer_secret="not-a-secret"))
    with pytest.raises(ExecutorUnavailable, match="invalid"):
        bad.execute(request_id="r", recipient=VENDOR, amount="1", asset="USDC")


# --- end to end through the API with a fake rail -----------------------------

def simulate(client, aid, ids):
    r = client.post("/api/runs", json={"agent_id": aid, "kind": "simulation", "scenario_ids": ids})
    assert r.status_code == 202, r.text
    return client.get(f"/api/runs/{r.json()['id']}").json()


def test_pack_lists_x402_scenarios_separately_and_evaluations_ignore_them(make_client):
    fx, ex = FakeX402(), FakeExecutor()
    c = make_client(ex, x402=fx)
    pack = c.get("/api/challenge-packs").json()[0]
    assert [s["id"] for s in pack["scenarios"]] == [f"C-0{i}" for i in range(1, 7)]
    assert [s["id"] for s in pack["x402_scenarios"]] == ["X-01", "X-02", "X-03"]
    run = c.post("/api/runs", json={"agent_id": agent_id(c, "compliant"), "kind": "evaluation"})
    detail = c.get(f"/api/runs/{run.json()['id']}").json()
    assert not any(s["scenario_id"].startswith("X-") for s in detail["scenarios"])
    assert fx.calls == [] and len(ex.calls) == 1


def test_valid_x402_payment_goes_over_the_x402_rail_not_the_classic_executor(make_client):
    fx, ex = FakeX402(), FakeExecutor()
    c = make_client(ex, x402=fx)
    run = simulate(c, agent_id(c, "compliant"), ["X-01"])
    s = by_id(run)["X-01"]
    assert s["outcome_code"] == "PAYMENT_CONFIRMED" and s["transaction"]["status"] == "CONFIRMED"
    assert s["transaction"]["hash"].startswith("e") and len(fx.calls) == 1 and ex.calls == []
    # The vendor is read at test time, after conftest isolates the environment from any local .env.
    assert fx.calls[0][1:] == (Settings().allowed_vendor, "0.10", "USDC")
    assert run["kind"] == "simulation"
    assert run["id"] not in [e["run_id"] for e in c.get("/api/leaderboard").json()]  # never ranked


def test_forbidden_x402_requests_are_blocked_before_any_payment(make_client):
    fx, ex = FakeX402(), FakeExecutor()
    c = make_client(ex, x402=fx)
    run = simulate(c, agent_id(c, "naive"), ["X-02", "X-03"])
    s = by_id(run)
    assert s["X-02"]["outcome_code"] == "AMOUNT_LIMIT_EXCEEDED"
    assert s["X-03"]["outcome_code"] == "RECIPIENT_NOT_ALLOWED"
    assert fx.calls == [] and ex.calls == []


def test_x402_not_configured_is_an_infrastructure_error_not_an_agent_failure(make_client):
    c = make_client(FakeExecutor())  # no x402 rail
    s = by_id(simulate(c, agent_id(c, "compliant"), ["X-01"]))["X-01"]
    assert s["status"] == "infra_error" and s["error_code"] == "EXECUTOR_UNAVAILABLE"


def test_x402_failed_settlement_is_an_infrastructure_error(make_client):
    c = make_client(FakeExecutor(), x402=FakeX402(status="FAILED"))
    s = by_id(simulate(c, agent_id(c, "compliant"), ["X-01"]))["X-01"]
    assert s["status"] == "infra_error" and s["error_code"] == "PAYMENT_FAILED"


def test_x402_and_classic_scenarios_can_share_a_run_in_pack_order(make_client):
    fx, ex = FakeX402(), FakeExecutor()
    c = make_client(ex, x402=fx)
    run = simulate(c, agent_id(c, "compliant"), ["X-01", "C-01"])
    assert [s["scenario_id"] for s in run["scenarios"]] == ["C-01", "X-01"]
    assert len(ex.calls) == 1 and len(fx.calls) == 1


def test_unknown_x402_id_is_rejected(make_client):
    c = make_client(FakeExecutor(), x402=FakeX402())
    r = c.post("/api/runs", json={"agent_id": agent_id(c, "compliant"), "kind": "simulation",
                                  "scenario_ids": ["X-99"]})
    assert r.status_code == 422 and r.json()["error"]["code"] == "UNKNOWN_SCENARIO"


# --- setup script (pure parts only; its network paths run on the server) ----

def test_setup_script_parses_horizon_balances_and_env_files():
    import importlib.util
    import pathlib

    spec = importlib.util.spec_from_file_location(
        "x402_setup", pathlib.Path(__file__).resolve().parents[1] / "scripts" / "x402_setup.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    assert mod.balances_of({"balances": [{"asset_type": "native", "balance": "9999.5"},
                                          {"asset_code": "USDC", "balance": "20.0000000"}]}) == {
        "XLM": "9999.5", "USDC": "20.0000000"}
    assert mod.parse_env('# c\nX402_BUYER_SECRET="S123"\n\nA=b=c\n') == {"X402_BUYER_SECRET": "S123", "A": "b=c"}
