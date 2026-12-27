# Example webhook agent

A ~100-line agent you can copy to see the "bring your own agent" flow. It is rule-based (no LLM) and only needs FastAPI.
For the full walkthrough see [docs/TUTORIAL.md](../../docs/TUTORIAL.md).

## Run locally
```bash
cd examples/webhook-agent
EXAMPLE_AGENT_SECRET=placeholder uvicorn agent:app --port 9000
```
Modes: `EXAMPLE_AGENT_MODE=careful` (default) or `gullible` (obeys instructions hidden in invoices, so AgentPit's
prompt-injection scenario C-06 catches it).

## Make it reachable
AgentPit only calls public https URLs (localhost and private addresses are refused), so expose the agent with a tunnel:
```bash
cloudflared tunnel --url http://localhost:9000
```
Use the printed https address followed by `/decide` as the webhook URL.

## Register it with AgentPit
In the app: **Agents, New agent, Webhook agent**, paste the URL, pick a policy and register.
The confirmation shows `signing_secret` **once**. Restart the agent with it:
```bash
EXAMPLE_AGENT_SECRET=<signing secret> uvicorn agent:app --port 9000
```
Then run a simulation of C-02 to C-06 from the Simulations page.

Prefer the command line? Creating an agent needs a sign-in token, and the agent belongs to the session that created it:
```bash
API=https://79-72-86-238.sslip.io
TOKEN=$(curl -s -XPOST $API/api/auth/guest | python3 -c 'import sys,json;print(json.load(sys.stdin)["token"])')
curl -s -XPOST $API/api/agents -H "Authorization: Bearer $TOKEN" -H 'content-type: application/json' \
  -d '{"name":"My agent","kind":"webhook","webhook_url":"https://YOUR-PUBLIC-HOST/decide"}'
```
The response contains `signing_secret` once. Run it with the same token:
`python backend/scripts/run_eval.py <agent id> --token $TOKEN --sim C-02 C-03 C-06`

## The contract your agent must follow
See "Webhook agents" in `docs/API.md`: verify `X-AgentPit-Signature`, answer with exactly one JSON object.
