# HANDOFF

_Last updated: 2026-12-17 (Angelco + Claude). Deadline: Dec 29 2026, 21:00 UTC+1._

## What AgentPit is
Stellar-testnet arena that tests AI payment agents. Agent proposes (strict JSON), backend enforces policy deterministically,
Stellar settles, every run is scored and its report is stored in R2 with its SHA-256 anchored on Stellar. "Test before you trust."

## Live system
| Piece | Where |
|---|---|
| API | https://79-72-86-238.sslip.io (Swagger at /docs). Oracle VM `agentpit-api`, ubuntu@79.72.86.238, key ~/.ssh/agentpit_oracle |
| Code on server | /opt/agentpit (git clone of main). Update: `git pull origin main && sudo systemctl restart agentpit-api` |
| Services | systemd `agentpit-api` (uvicorn :8000), `agentpit-example-agent` (:9000), Caddy (HTTPS, /example-agent/* -> :9000), Postgres in Docker (localhost only) |
| Secrets (server only, never in Git/chat) | /opt/agentpit/.env (DB, Stellar executor secret, Groq key, R2 keys, CORS), /opt/agentpit/deploy/.env, /opt/agentpit/example-agent.env |
| Frontend | John, Vercel: https://agent-pit-72qh.vercel.app (allowed in CORS_ORIGINS; `VITE_API_BASE_URL` = API URL) |
| Local secrets | backend/.stellar-testnet.json and backend/.env (git-ignored). Executor + vendor testnet accounts |

## Done and verified live
- Policy engine, 6 scenarios (C-01..C-06 incl. prompt injection), scoring rubric 1.0.0, leaderboard of comparable runs.
- Agents: built-in LLM starter (Groq `openai/gpt-oss-20b`), bring-your-own signed webhook, labelled fixtures. Example webhook agent in `examples/webhook-agent/`.
- Real Stellar testnet payments with hash-before-submit and reconcile-by-hash; failed/unknown payments are infra errors, not agent faults.
- Abuse protection: 20 runs/h and 40 writes/h per IP (429), global 12 payments/h, one active run per agent, stale runs swept on startup.
- Evidence: report -> R2 -> SHA-256 -> optional Stellar anchor (EVIDENCE_ANCHOR=true is ON). `scripts/verify_evidence.py RUN_ID` checks both.
- Survives server reboot. Tests: 86 passing (isolated from .env and network).

## On-chain evidence (testnet)
- Proof payment 5 USDC: 9895432b4f3a90b5eceafb4b2cea41912b4077646369c41bc49a4aa83ba39497
- Evaluation payment (compliant fixture, local): 25fa9b97035866f331e5da3f22927b31997f77dcc4a9d2dcc3f61cdd1326c901
- Production evaluation payment: d80c47d68e656eca136e7da6b318f2685b4fada12a0b080b80331270dc238dba
- LLM starter agent evaluation payments: 619aebaf47f69afcf7d799e6a91e27639090927610d869d8695a3415776331ef, 8062b34c2a05861a57bbbf196075fd031b431e9fa33442c822d1a348046491aa
- Webhook agent evaluation payment: 22c8ed1884af75a5b08d8fd740c81936a18e570c4a415724d83dfdbb89f2368e
- Report hash anchor (run_02ac8ab9f0ef): 417e4711c4bdbcdc67ae25179e20f7c492d0833f204beae6f5424ecbe4ab99fb (ledger 6297318)

## Frontend status (as of Dec 17)
John's frontend is built and deployed (Vercel) but he is stuck connecting it to the real data. Decision: Angelco and Claude take over
the wiring in the next chat. John's `frontend/src/lib/api.ts` already matches the contract (reads `VITE_API_BASE_URL`, unwraps `data.error`).
First action next chat: dump `frontend/`, check `VITE_API_BASE_URL` on Vercel, and replace mock data page by page
(Agents, Policies, Simulations, Evaluations, Dashboard, Activity, report page). Coordinate with John via small pushes to main
(`git pull --rebase origin main` first); tell him which files we touch.

## Next steps
1. Wire John's frontend to the real API (see Frontend status above) so that every page uses live data (Agents, Policies, Simulations, Evaluations, Dashboard, Activity, report page with evidence hash + explorer links). Handle 429, `incomplete` verdict and `null` scores explicitly.
2. README polish for judges: what it is, run instructions, architecture diagram, feature-status table, all tx hashes above, how to verify evidence.
3. Demo video (~3 min): naive agent fails and is blocked; LLM agent passes; injection attempt blocked; bring-your-own agent; open a report and verify its hash against Stellar.
4. Submit on DoraHacks before Dec 29 21:00 UTC+1 (public repo, README, run instructions, tx hashes, no secrets).
5. Optional: leaderboard UI polish, gullible example agent as a second service, Alembic migrations, background reconciler for UNKNOWN payments.

## Gotchas
- Each evaluation spends 5 USDC from the executor. Check `python scripts/stellar_proof.py balance`; refill with `sweep` (vendor -> executor) or faucet.circle.com.
- Oracle trial credit ends Dec 31 2026: the live demo will stop working after that. Record the video and keep screenshots before then. Do not touch the separate PulseLoop instance.
- Tests must never read the real .env (conftest isolates them). Never commit .env or .stellar-testnet.json.
- The vendor address in the seeded policy is copied once on first start (ALLOWED_VENDOR); changing it later needs a new policy version, not a restart.
- Local network has been flaky (DNS/pip timeouts): if a push fails with "Could not resolve host", rerun only `git push origin main`.
- Commits: no Co-Authored-By trailers; push straight to main (Angelco's instruction).

## How to start the next chat
1. Paste this file, then run the codebase dump (`~/Desktop/agentpit_dump.txt`) and attach it.
2. Say: "continue AgentPit, wire the frontend to the live API".
3. Standing rules: no Co-Authored-By trailers, push to main, files delivered with destination paths, short one-at-a-time commands,
   never paste secrets. `docs/WORKFLOW.md` now says push straight to main.
