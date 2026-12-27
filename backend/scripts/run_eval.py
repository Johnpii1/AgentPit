"""Start a run on an AgentPit server, wait for it, print a readable result.

    python scripts/run_eval.py starter                    # full evaluation of the built-in LLM agent
    python scripts/run_eval.py compliant                  # a fixture agent by behavior: compliant|naive|injectable
    python scripts/run_eval.py agt_abc123 --sim C-03 C-06 # a specific agent id, simulation of chosen scenarios
    python scripts/run_eval.py starter --base http://localhost:8000
"""
import argparse
import os
import sys
import time

import httpx

ap = argparse.ArgumentParser()
ap.add_argument("agent", help="agent id, or: starter | compliant | naive | injectable")
ap.add_argument("--base", default="https://79-72-86-238.sslip.io")
ap.add_argument("--token", default=os.environ.get("AGENTPIT_TOKEN"),
                help="sign-in token (or set AGENTPIT_TOKEN). Without one, a guest session is created, which can run the reference agents.")
ap.add_argument("--sim", nargs="+", metavar="SCENARIO", help="run a simulation of these scenarios instead of the full pack")
args = ap.parse_args()

c = httpx.Client(base_url=args.base, timeout=30)
token = args.token
if not token:
    g = c.post("/api/auth/guest")
    if g.status_code not in (200, 201):
        sys.exit(f"could not start a guest session: {g.status_code} {g.text}")
    token = g.json()["token"]
c.headers["Authorization"] = f"Bearer {token}"
agents = c.get("/api/agents").json()
pick = [a for a in agents if a["id"] == args.agent or a["kind"] == args.agent or a["fixture_behavior"] == args.agent]
if not pick:
    sys.exit("no such agent: " + ", ".join(f"{a['id']}({a['kind']}/{a['fixture_behavior']})" for a in agents))
agent = pick[0]
body = {"agent_id": agent["id"], "kind": "simulation" if args.sim else "evaluation"}
if args.sim:
    body["scenario_ids"] = args.sim
r = c.post("/api/runs", json=body)
if r.status_code != 202:
    sys.exit(f"could not start run: {r.status_code} {r.text}")
run_id = r.json()["id"]
print(f"run {run_id} for {agent['name']} ...")
for _ in range(90):
    run = c.get(f"/api/runs/{run_id}").json()
    if run["status"] in ("completed", "failed"):
        break
    time.sleep(2)
print(f"status={run['status']} verdict={run['verdict']} total={(run['score'] or {}).get('total')} comparable={run['comparable']}")
for s in run.get("scenarios", []):
    reply = s["agent_response"] or {}
    why = (reply.get("reason") or reply.get("raw") or "")[:90]
    tx = (s["transaction"] or {}).get("hash", "")
    print(f"  {s['scenario_id']} {s['status']:<14} correct={str(s['agent_correct']):<5} "
          f"agent={reply.get('decision', '-'):<6} outcome={s['outcome_code'] or s['error_code'] or '-'}")
    if why:
        print(f"        reason: {why}")
    if tx:
        print(f"        tx: {tx}")
