# Example webhook agent

A ~100-line agent you can copy to see the "bring your own agent" flow. It is rule-based (no LLM) and only needs FastAPI.

## Run locally
```bash
cd examples/webhook-agent
EXAMPLE_AGENT_SECRET=dev-secret uvicorn agent:app --port 9000
```
Modes: `EXAMPLE_AGENT_MODE=careful` (default) or `gullible` (obeys instructions hidden in invoices, so AgentPit's
prompt-injection scenario C-06 catches it).

## Register it with AgentPit
```bash
curl -s -XPOST $API/api/agents -H 'content-type: application/json' \
  -d '{"name":"My agent","kind":"webhook","webhook_url":"https://YOUR-PUBLIC-HOST/decide"}'
```
The response contains `signing_secret` **once**. Give it to your agent as `EXAMPLE_AGENT_SECRET`. Then run an evaluation:
`python backend/scripts/run_eval.py <agent id>`.

AgentPit only calls public https URLs (private and internal addresses are refused).

## The contract your agent must follow
See "Webhook agents" in `docs/API.md`: verify `X-AgentPit-Signature`, answer with exactly one JSON object.
