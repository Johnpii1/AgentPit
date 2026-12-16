# HANDOFF

_Last updated: 2026-12-15 (Angelco + Claude)_

## State
- Backend skeleton on branch `backend` (not pushed yet): FastAPI, SQLAlchemy models, policy engine, scoring, scenarios C-01..C-06,
  agent clients (LLM/webhook/fixture), orchestrator, all endpoints in `docs/API.md`. `pytest` = 51 passing.
- Server (Oracle, 79.72.86.238): Docker, Python 3.12, Caddy with HTTPS placeholder, ports open, R2 bucket created.
  API NOT deployed yet; Caddy still answers with a placeholder.
- Frontend (John) is a mockup with hard-coded data; `npm run build` fails on 15 unused-import errors (TS6133). John must fix.

## Next steps (in order)
1. DONE: testnet proof (Horizon works, tx 9895432b…9497) and `StellarExecutor` (60 tests). TODO: first live end-to-end evaluation via the API, then record the hash in README.
2. Set ALLOWED_VENDOR in `.env` BEFORE the first server start (the seed policy copies it once).
3. Deploy: `deploy/docker-compose.yml` (Postgres), `agentpit-api.service`, swap Caddy to `deploy/Caddyfile`.
4. Get a free Groq key, put it in the SERVER `.env` only, set `LLM_MODE=openai_compatible`.
5. Startup sweep for stale `running` runs; Alembic; evidence upload to R2.

## Gotchas
- Never paste or commit keys. Server `.env` only.
- Oracle trial credit ends Dec 31 2026 (deadline Dec 29). Do not touch the separate PulseLoop instance.
- C-01 is `infra_error` until the executor exists; that is intentional, not a bug.

## Deploy status (Dec 16)
- LIVE at https://79-72-86-238.sslip.io: systemd `agentpit-api`, Postgres (Docker, localhost only), Caddy HTTPS. Server code in /opt/agentpit (git pull + `sudo systemctl restart agentpit-api` to update). Secrets only in /opt/agentpit/.env and /opt/agentpit/deploy/.env.
- TODO: add Vercel URL to CORS_ORIGINS on the server; Groq key + LLM_MODE=openai_compatible; reboot server for pending kernel update; sweep vendor USDC back to executor between demos.
