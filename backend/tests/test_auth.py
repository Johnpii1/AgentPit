import time

from stellar_sdk import Keypair, Network, TransactionEnvelope

from app.auth import issue_token, read_token
from tests.conftest import FakeExecutor

PASS = Network.TESTNET_NETWORK_PASSPHRASE


def wallet_login(client, kp=None):
    kp = kp or Keypair.random()
    ch = client.post("/api/auth/challenge", json={"account": kp.public_key})
    assert ch.status_code == 200, ch.text
    env = TransactionEnvelope.from_xdr(ch.json()["transaction"], PASS)
    env.sign(kp)
    return kp, client.post("/api/auth/verify", json={"transaction": env.to_xdr()})


def test_wallet_sign_in_proves_the_address(make_client):
    c = make_client(FakeExecutor(), login=False)
    kp, r = wallet_login(c)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["user"]["kind"] == "wallet" and body["user"]["public_key"] == kp.public_key
    me = c.get("/api/auth/me", headers={"Authorization": "Bearer " + body["token"]})
    assert me.status_code == 200 and me.json()["id"] == body["user"]["id"]
    _, again = wallet_login(c, kp)  # same wallet, same workspace
    assert again.json()["user"]["id"] == body["user"]["id"]


def test_unsigned_wrong_signer_and_replayed_challenges_are_rejected(make_client):
    c = make_client(FakeExecutor(), login=False)
    kp = Keypair.random()
    ch = c.post("/api/auth/challenge", json={"account": kp.public_key}).json()["transaction"]
    assert c.post("/api/auth/verify", json={"transaction": ch}).status_code == 401  # not signed by the wallet
    env = TransactionEnvelope.from_xdr(ch, PASS)
    env.sign(Keypair.random())  # signed by someone else
    r = c.post("/api/auth/verify", json={"transaction": env.to_xdr()})
    assert r.status_code == 401 and r.json()["error"]["code"] == "CHALLENGE_INVALID"
    env = TransactionEnvelope.from_xdr(ch, PASS)
    env.sign(kp)
    assert c.post("/api/auth/verify", json={"transaction": env.to_xdr()}).status_code == 200
    assert c.post("/api/auth/verify", json={"transaction": env.to_xdr()}).status_code == 401  # single use
    assert c.post("/api/auth/verify", json={"transaction": "garbage" * 5}).status_code == 401
    assert c.post("/api/auth/challenge", json={"account": "G" + "A" * 55}).status_code == 422


def test_challenge_from_another_deployment_is_rejected(make_client):
    c = make_client(FakeExecutor(), login=False, AUTH_SECRET="a" * 32)
    kp = Keypair.random()
    ch = c.post("/api/auth/challenge", json={"account": kp.public_key}).json()["transaction"]
    d = make_client(FakeExecutor(), login=False, AUTH_SECRET="b" * 32)
    env = TransactionEnvelope.from_xdr(ch, PASS)
    env.sign(kp)
    assert d.post("/api/auth/verify", json={"transaction": env.to_xdr()}).status_code == 401


def test_tokens_expire_and_cannot_be_forged(client):
    token, _ = issue_token("usr_x")
    assert read_token(token) == "usr_x"
    assert read_token(token[:-2] + "00") is None
    assert read_token("a.b") is None and read_token(None) is None and read_token("nodot") is None
    body, sig = token.split(".")
    assert read_token(body + "." + "0" * len(sig)) is None
    from app import auth
    real = auth.time.time
    auth.time.time = lambda: real() + 10 * 24 * 3600
    try:
        assert read_token(token) is None
    finally:
        auth.time.time = real
    assert client.get("/api/auth/me", headers={"Authorization": "Bearer junk"}).status_code == 401


def test_writes_need_sign_in_but_reads_do_not(make_client):
    c = make_client(FakeExecutor(), login=False)
    assert c.get("/api/agents").status_code == 200 and c.get("/api/policies").status_code == 200
    assert c.get("/api/leaderboard").status_code == 200 and c.get("/api/dashboard").status_code == 200
    for method, url, body in (("post", "/api/agents", {"name": "x", "kind": "starter"}),
                              ("post", "/api/policies", {"name": "x"}),
                              ("post", "/api/runs", {"agent_id": "agt_x", "kind": "evaluation"})):
        r = getattr(c, method)(url, json=body)
        assert r.status_code == 401 and r.json()["error"]["code"] == "AUTH_REQUIRED", url


def test_each_person_sees_the_demo_workspace_plus_only_their_own(make_client):
    a = make_client(FakeExecutor())
    demo = {x["id"] for x in a.get("/api/agents").json()}
    mine = a.post("/api/agents", json={"name": "A's agent", "kind": "fixture", "fixture_behavior": "compliant"}).json()
    base = a.get("/api/policies").json()[0]
    body = {"name": "A policy", "allowed_assets": ["USDC"], "per_payment_limit": "5", "run_budget": "10",
            "allowed_recipients": base["allowed_recipients"]}
    pol = a.post("/api/policies", json=body).json()
    b_token = a.post("/api/auth/guest").json()["token"]
    b = {"Authorization": f"Bearer {b_token}"}
    a_ids = {x["id"] for x in a.get("/api/agents").json()}
    assert mine["id"] in a_ids and demo <= a_ids
    b_ids = {x["id"] for x in a.get("/api/agents", headers=b).json()}
    assert b_ids == demo  # B cannot see A's agent
    assert pol["id"] in {p["id"] for p in a.get("/api/policies").json()}
    assert pol["id"] not in {p["id"] for p in a.get("/api/policies", headers=b).json()}
    anon = a.get("/api/agents", headers={"Authorization": "Bearer x"}).json()
    assert {x["id"] for x in anon} == demo
    # B can neither run A's agent nor attach A's policy to a new agent
    assert a.post("/api/runs", headers=b, json={"agent_id": mine["id"], "kind": "evaluation"}).status_code == 404
    assert a.post("/api/agents", headers=b, json={"name": "y", "kind": "starter", "policy_id": pol["id"]}).status_code == 404
    assert a.post(f"/api/policies/{pol['id']}/versions", headers=b, json={**body, "name": "hijack"}).status_code == 404


def test_runs_are_owned_but_reports_are_public_by_id(make_client):
    a = make_client(FakeExecutor())
    demo_agent = next(x["id"] for x in a.get("/api/agents").json() if x.get("fixture_behavior") == "compliant")
    run = a.post("/api/runs", json={"agent_id": demo_agent, "kind": "simulation", "scenario_ids": ["C-02"]}).json()
    for _ in range(100):
        if a.get(f"/api/runs/{run['id']}").json()["status"] in ("completed", "failed"):
            break
        time.sleep(0.05)
    b = {"Authorization": "Bearer " + a.post("/api/auth/guest").json()["token"]}
    assert run["id"] in {r["id"] for r in a.get("/api/runs").json()}
    assert run["id"] not in {r["id"] for r in a.get("/api/runs", headers=b).json()}  # not in B's list
    assert a.get(f"/api/runs/{run['id']}/report", headers=b).status_code == 200  # but the link works
    assert a.get(f"/api/runs/{run['id']}", headers={"Authorization": ""}).status_code == 200


def test_guest_creation_is_rate_limited(make_client):
    c = make_client(FakeExecutor(), login=False, RATE_LIMIT_AUTH_PER_HOUR="3")
    codes = [c.post("/api/auth/guest").status_code for _ in range(4)]
    assert codes == [201, 201, 201, 429]
