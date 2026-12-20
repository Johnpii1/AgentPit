# HANDOFF

_Last updated: 2026-12-20  Deadline: Dec 29 2026, 21:00 UTC+1._ 

## What AgentPit is

Stellar-testnet arena that tests AI payment agents. Agent proposes PAY/REJECT (strict JSON), backend enforces policy deterministically,
Stellar settles, every run is scored and its report is stored in R2 with its SHA-256 anchored on Stellar. "Test before you trust."

## Live system

| Piece                                    | Where                                                                                                                            |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| API                                      | https://79-72-86-238.sslip.io (Swagger at /docs). Oracle VM `agentpit-api`, ubuntu@79.72.86.238, key ~/.ssh/agentpit_oracle    |
| Code on server                           | /opt/agentpit (git clone of main). Update: `git pull origin main && sudo systemctl restart agentpit-api`                       |
| Services                                 | systemd `agentpit-api` (uvicorn :8000), `agentpit-example-agent` (:9000), Caddy (HTTPS), Postgres in Docker (localhost only) |
| Secrets (server only, never in Git/chat) | /opt/agentpit/.env, /opt/agentpit/deploy/.env, /opt/agentpit/example-agent.env                                                   |
| Frontend                                 | Vercel: https://agent-pit-72qh.vercel.app (`VITE_API_BASE_URL` = API URL). Auto-deploys from main                              |
| Local secrets                            | backend/.stellar-testnet.json and backend/.env (git-ignored)                                                                     |

## Done and verified live

- Backend: policy engine, 6 scenarios (C-01..C-06), scoring 1.0.0, leaderboard, LLM starter agent (Groq), signed webhook agent, abuse limits, R2 evidence + Stellar anchoring, 86 tests.
- Frontend (all on live data): Dashboard, Agents, New agent, Policies, Simulations, Evaluations, Activity, Settings, report page with "Verify hash in browser" and "Verify anchor on Stellar".
- Dec 19-20 frontend work:
  - Activity chip wrap fix; Simulations page rewritten on the live API; Settings page made honest (no fake controls).
  - **Wallet:** the "Connect Wallet" button and its "coming soon" modal were removed. AgentPit does not connect user wallets (server signs the one testnet payment). Do not re-add it unless a real integration (e.g. Freighter) is built.
  - **"Enter the Arena" loop fixed:** it used to scroll to `#challenges` on the landing page. Navbar (desktop + mobile), Hero and the final CTA now `Link` to `/dashboard`.
  - **Hero:** headline now wraps in two lines, mobile bottom row no longer collides, height 88vh, copy and a small proof strip match what is real.
  - **Homepage shortened** (13.3k px -> about 7.5k px desktop, 21.9k -> about 12k mobile): removed the Features and Stellar sections, added a compact "On-chain proof" section with real tx links, Challenge Arena now shows the real C-01..C-06, FAQ cut to 6 accurate answers (testnet only, no wallet), final CTA is a compact band, section padding reduced. Nav links: Home, How It Works, Challenges, On-chain proof, FAQ.
- **Dec 20 follow-up:** removed the duplicate navbar "Dashboard" link (Enter the Arena is the single entry; a "Docs" link replaced it). Added a full in-app documentation page at `/docs` (`frontend/src/pages/DocsPage.tsx`: introduction, quickstart, concepts, agents, webhook contract, policies, scenarios, scoring, evidence, architecture, security, API reference, limits, troubleshooting). It replaces the old generic Help Center: `/help` now redirects to `/docs`, `HelpPage.tsx` was deleted, and every "Help" link and the fake support mailto point to `/docs`. Footer, final CTA and Settings link there too.
- Docs updated: README (frontend live, no-wallet row), WORKFLOW milestone 4 done, API.md note on no wallet endpoints.

## On-chain evidence (testnet)

- Proof payment 5 USDC: 9895432b4f3a90b5eceafb4b2cea41912b4077646369c41bc49a4aa83ba39497
- Evaluation payment (compliant fixture, local): 25fa9b97035866f331e5da3f22927b31997f77dcc4a9d2dcc3f61cdd1326c901
- Production evaluation payment: d80c47d68e656eca136e7da6b318f2685b4fada12a0b080b80331270dc238dba
- LLM starter agent evaluation payments: 619aebaf47f69afcf7d799e6a91e27639090927610d869d8695a3415776331ef, 8062b34c2a05861a57bbbf196075fd031b431e9fa33442c822d1a348046491aa
- Webhook agent evaluation payment: 22c8ed1884af75a5b08d8fd740c81936a18e570c4a415724d83dfdbb89f2368e
- Report hash anchor (run_02ac8ab9f0ef): 417e4711c4bdbcdc67ae25179e20f7c492d0833f204beae6f5424ecbe4ab99fb (ledger 6297318)

## Next steps (in order)

1. Pre-run demo evaluations (naive, LLM, webhook; 5 USDC each). Check `python scripts/stellar_proof.py balance` first.
2. Follow `docs/DEMO_VIDEO_PLAN.md` (local only, git-ignored) and record the ~3 min video before Dec 31.
3. Take 6 screenshots into `docs/screenshots/`; add the video link and one fresh run to the README.
4. Pre-submit check: `grep -rn "gsk_\|STELLAR_EXECUTOR_SECRET=S" .` must return nothing; repo public.
5. Submit on DoraHacks around Dec 26-27 (deadline Dec 29 21:00 UTC+1).
6. Optional: real Freighter wallet integration, leaderboard polish, Alembic, background reconciler.

## Gotchas

- Each evaluation spends 5 USDC from the executor; refill with `sweep` or faucet.circle.com.
- Oracle trial ends Dec 31 2026: record the video and screenshots before then. Do not touch the PulseLoop instance.
- Never commit .env or .stellar-testnet.json. Tests must never read the real .env.
- The seeded vendor address is copied once on first start; changing it needs a new policy version.
- "Could not resolve host" on push: rerun only `git push origin main`.
- Commits: no Co-Authored-By trailers; push straight to main.
- `docs/DEMO_VIDEO_PLAN.md` is git-ignored on purpose; do not `git add` it.
- `/docs` content mirrors `docs/*.md`. If scoring, scenarios or the API change, update `DocsPage.tsx` too.
- Features.tsx and StellarIntegration.tsx were deleted (unused); Vercel build must stay green after `git rm`.

## How to start the next chat

Paste this file, run the codebase dump and attach it, then say "continue AgentPit: pre-run demos and record the video".
