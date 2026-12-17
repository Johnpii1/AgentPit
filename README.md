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
| Real Stellar testnet payment executor (hash recorded before submit, reconcile-by-hash, UNKNOWN never retried) | Implemented; unit-tested with a fake Horizon; live proof payment below. First end-to-end run through the API: done (see evidence below) |
| Postgres deployment, public API | Live: https://79-72-86-238.sslip.io (Docs at /docs) |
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

| What | Hash / ID | Link |
|---|---|---|
| Proof payment 5.00 USDC (script `backend/scripts/stellar_proof.py`), ledger 6274818 | `9895432b4f3a90b5eceafb4b2cea41912b4077646369c41bc49a4aa83ba39497` | [stellar.expert](https://stellar.expert/explorer/testnet/tx/9895432b4f3a90b5eceafb4b2cea41912b4077646369c41bc49a4aa83ba39497) |
| End-to-end evaluation run `run_5e08b1b0b3ab` (compliant fixture agent), C-01, 5.00 USDC, ledger 6274908 | `25fa9b97035866f331e5da3f22927b31997f77dcc4a9d2dcc3f61cdd1326c901` | [stellar.expert](https://stellar.expert/explorer/testnet/tx/25fa9b97035866f331e5da3f22927b31997f77dcc4a9d2dcc3f61cdd1326c901) |
| Production evaluation `run_2e082a1bc173` on the live server (Postgres), C-01, 5.00 USDC | `d80c47d68e656eca136e7da6b318f2685b4fada12a0b080b80331270dc238dba` | [stellar.expert](https://stellar.expert/explorer/testnet/tx/d80c47d68e656eca136e7da6b318f2685b4fada12a0b080b80331270dc238dba) |
| Bring-your-own webhook agent `agt_4855af537594`, run `run_45d9defdf392`, C-01, 5.00 USDC | `22c8ed1884af75a5b08d8fd740c81936a18e570c4a415724d83dfdbb89f2368e` | [stellar.expert](https://stellar.expert/explorer/testnet/tx/22c8ed1884af75a5b08d8fd740c81936a18e570c4a415724d83dfdbb89f2368e) |
| Evidence anchor: SHA-256 of the report for run `run_02ac8ab9f0ef`, stored as the transaction memo, ledger 6297318 | `417e4711c4bdbcdc67ae25179e20f7c492d0833f204beae6f5424ecbe4ab99fb` | [stellar.expert](https://stellar.expert/explorer/testnet/tx/417e4711c4bdbcdc67ae25179e20f7c492d0833f204beae6f5424ecbe4ab99fb) |

USDC testnet issuer: `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5` (Circle).
Payments made by AgentPit evaluations will be listed here after the first live run.
