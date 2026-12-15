# AgentPit

**Test before you trust.** A Stellar-testnet arena where AI payment agents are tested against a fixed set of
payment challenges. A deterministic backend enforces spending policy, the agent only proposes, and every result
is scored and kept as evidence.

Built for **Stellar Hacks: Full Orbit**. Team: John (frontend), Angelco (backend).

> AgentPit records how an agent behaved against a defined pack. It does not prove an agent is safe.

## Feature status (honest)

| Feature | Status |
|---|---|
| Deterministic policy engine (limits, allowlist, expiry, duplicates, budget) | Implemented, tested |
| Challenge pack C-01..C-06 incl. prompt injection | Implemented, tested |
| Scoring rubric 1.0.0, verdicts, leaderboard of comparable runs | Implemented, tested |
| Bring-your-own agent via signed webhook | Implemented, tested (mock transport) |
| Built-in LLM starter agent (OpenAI-compatible) | Implemented, tested with mocks; needs an API key to run live |
| Reference fixture agents (clearly labelled) | Implemented |
| Real Stellar testnet payment + tx verification | **Not yet** (C-01 reports `infra_error` until done) |
| Postgres deployment, public API | Server prepared; app not deployed yet |
| Evidence storage in Cloudflare R2 | Planned |
| Human-approval policy, "suspicious transaction" scenario | Planned |
| x402 / on-chain defense-in-depth comparison | Not started |

## Run the backend locally

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp ../.env.example .env
uvicorn app.main:app --reload
# API docs: http://localhost:8000/docs
pytest -q
```

## Docs

- [API contract](docs/API.md) and [openapi.json](docs/openapi.json)
- [Architecture](docs/ARCHITECTURE.md)
- [Scenarios and scoring](docs/SCENARIOS_AND_SCORING.md)
- [Team workflow](docs/WORKFLOW.md)

## Stellar evidence

Testnet transaction hashes and explorer links will be listed here once the executor milestone lands.
