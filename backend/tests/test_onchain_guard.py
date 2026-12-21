import importlib.util
import pathlib

from stellar_sdk import Account, Keypair
from stellar_sdk.operation import SetOptions

SPEC = importlib.util.spec_from_file_location(
    "onchain_guard", pathlib.Path(__file__).resolve().parents[1] / "scripts" / "onchain_guard.py")
guard = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(guard)

EX, CO = Keypair.random(), Keypair.random()


def options(tx):
    return [op for op in tx.transaction.operations if isinstance(op, SetOptions)]


def test_enable_requires_two_signatures_for_payments_but_one_for_anchoring():
    ops = options(guard.enable_tx(Account(EX.public_key, 5), CO.public_key))
    assert ops[0].signer.weight == 1
    assert ops[1].low_threshold == 1   # bump_sequence (evidence anchoring) stays a one-key operation
    assert ops[1].med_threshold == 2   # payments need executor + policy co-signer
    assert ops[1].high_threshold == 2  # changing signers needs both as well
    assert ops[1].master_weight == 1


def test_disable_restores_a_single_key_account():
    ops = options(guard.disable_tx(Account(EX.public_key, 5), CO.public_key))
    assert (ops[0].low_threshold, ops[0].med_threshold, ops[0].high_threshold) == (0, 0, 0)
    assert ops[1].signer.weight == 0


def test_env_parsing_ignores_comments_and_quotes():
    env = guard.parse_env('# x\nA=1\nB="two"\n\nC = three \n')
    assert env == {"A": "1", "B": "two", "C": "three"}


def test_codes_are_read_from_a_horizon_rejection():
    class E:
        extras = {"result_codes": {"transaction": "tx_failed", "operations": ["op_line_full"]}}
    assert guard.codes_of(E()) == ["tx_failed", "op_line_full"]


def test_defense_endpoint_is_public_and_honest(client):
    body = client.get("/api/defense-in-depth", headers={"Authorization": ""}).json()
    assert body["cosigner_configured"] is False
    by = {r["scenario_id"]: r for r in body["matrix"]}
    assert set(by) == {"C-01", "C-02", "C-03", "C-04", "C-05", "C-06", "bypass"}
    assert by["bypass"]["coverage"] == "full"
    assert by["C-04"]["coverage"] == by["C-05"]["coverage"] == "none"  # it must not oversell
    assert body["limits"] and body["controls"]


def test_endpoint_reports_a_configured_cosigner(make_client):
    c = make_client(None, login=False, STELLAR_POLICY_SIGNER_SECRET=Keypair.random().secret)
    assert c.get("/api/defense-in-depth").json()["cosigner_configured"] is True
