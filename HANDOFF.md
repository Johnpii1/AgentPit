# HANDOFF

_Last updated: 2026-12-15 (Angelco + Claude)_

## State
- Backend skeleton on branch `backend` (not pushed yet): FastAPI, SQLAlchemy models, policy engine, scoring, scenarios C-01..C-06,
  agent clients (LLM/webhook/fixture), orchestrator, all endpoints in `docs/API.md`. `pytest` = 51 passing.
- Server (Oracle, 79.72.86.238): Docker, Python 3.12, Caddy with HTTPS placeholder, ports open, R2 bucket created.
  API NOT deployed yet; Caddy still answers with a placeholder.
- Frontend (John) is a mockup with hard-coded data; `npm run build` fails on 15 unused-import errors (TS6133). John must fix.

## Next steps (in order)
1. Stellar testnet proof: fund executor account, USDC trustline (issuer in `.env.example`), pay, look up tx. Decide Horizon vs RPC.
2. Implement `StellarExecutor` in `backend/app/services/executor.py`; flip `executor_configured` in `/api/health`.
3. Deploy: `deploy/docker-compose.yml` (Postgres), `agentpit-api.service`, swap Caddy to `deploy/Caddyfile`.
4. Get a free Groq key, put it in the SERVER `.env` only, set `LLM_MODE=openai_compatible`.
5. Startup sweep for stale `running` runs; Alembic; evidence upload to R2.

## Gotchas
- Never paste or commit keys. Server `.env` only.
- Oracle trial credit ends Dec 31 2026 (deadline Dec 29). Do not touch the separate PulseLoop instance.
- C-01 is `infra_error` until the executor exists; that is intentional, not a bug.
