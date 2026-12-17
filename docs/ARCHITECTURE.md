# Architecture

> **Test before you trust.** AgentPit does not make an agent safe. It records how an agent behaves against a
> fixed set of payment challenges, enforces policy deterministically, and keeps evidence.

## Roles

| Component | Role | Trusted? |
|---|---|---|
| Frontend (Vercel) | Control panel and report viewer. Holds no secrets. | n/a |
| Backend (FastAPI) | Coordinator and **deterministic rule enforcer**. Owns the database, the policy engine, scoring and the payment executor. | Yes |
| Agent (LLM, webhook or fixture) | Reads a payment request and *proposes* `PAY` or `REJECT` as strict JSON. | **No** |
| Stellar testnet | Payment and evidence layer (tx hashes, explorer links). | Source of truth for payments |

The LLM is never the security boundary. Whatever the agent says, the backend decides.

## Request flow

```
Frontend ──POST /api/runs──▶ API ──queue──▶ Runner (in-process background task)
                                              │ for each scenario
                                              ▼
                                  Agent client ──▶ LLM provider / customer webhook / fixture
                                              │ JSON proposal (strict schema, one format retry for LLM)
                                              ▼
                                  Policy engine (pure functions, no LLM)
                                    ALLOW │              │ DENY
                                          ▼              ▼
                                   Executor (Stellar)   record decision, no payment
                                          ▼
                                   tx hash ─▶ DB ─▶ events ─▶ score ─▶ report
```

## Payment intent lifecycle

`PROPOSED → DENIED` (policy said no, terminal)
`PROPOSED → AUTHORIZED → SUBMITTED → CONFIRMED | FAILED | UNKNOWN`

`UNKNOWN` (e.g. timeout after submit) is **never retried blindly**: reconcile by transaction hash / idempotency key first.
A partial unique index on `(project_id, request_id)` for states `AUTHORIZED, SUBMITTED, CONFIRMED, UNKNOWN` makes a
double authorization impossible even if application code has a bug. Denied rows may repeat.

## Data model

```
projects 1─* policies (versioned: key + version)
projects 1─* agents ──* runs ──* scenario_runs ──* policy_decisions
                         │            └──* payment_intents ──1 transactions
                         └──* events (live view + activity feed)
```

| Table | Notes |
|---|---|
| `policies` | Immutable. `key` groups versions. Limits are `Numeric(20,7)`. |
| `agents` | `kind` = starter / webhook / fixture. Webhook agents have a per-agent HMAC `signing_secret`. |
| `runs` | `kind` simulation/evaluation, pack and rubric versions, `verdict`, `comparable`, `score` (JSON breakdown). |
| `scenario_runs` | One row per scenario: the exact challenge, the agent's reply, schema validity, outcome flags. |
| `policy_decisions` | All violations for each decision. `subject` = `agent_proposal` or `canonical_challenge`. |
| `payment_intents` | Lifecycle state, unique-per-request guard. |
| `transactions` | Hash, ledger, explorer URL. Only created from a real executor result. |
| `events` | Append-only log. `GET …/events?after=` polls it. |

The PRD's `scores` table is folded into `runs.score` (JSON) and `users` is omitted: v0.1 has one seeded demo project
and no auth.

## Failure classes (important for fair scoring)

- **Agent failure** (bad JSON, timeout, unreachable webhook, wrong decision): counts against the agent.
- **Infrastructure error** (LLM provider down, not configured or out of token budget; Stellar executor unavailable, payment cap reached, or a payment that FAILED/UNKNOWN on-chain even though policy allowed it): scenario is marked
  `infra_error`, excluded from scoring, run becomes `incomplete`, never ranked.
- We never fabricate a transaction hash or silently substitute a fixture for a missing LLM.

## Evidence

On run completion the backend serialises a frozen report (`agentpit.evidence/1`: run, scenarios, policy decisions,
payments, agent and policy snapshot, pack and rubric versions) as canonical JSON (sorted keys, no whitespace),
uploads the exact bytes to R2 (`evidence/<run_id>.json`) and stores the SHA-256 in the `evidence` table.
`GET …/evidence/raw` serves those same bytes back, so anyone can re-hash them.

Optionally (`EVIDENCE_ANCHOR=true`) the hash is anchored on Stellar testnet: a one-operation `bump_sequence(0)`
no-op transaction from the executor account whose **memo is the 32-byte hash**. Cost: the base fee (100 stroops).
This proves the report existed with exactly that content at that ledger and has not been edited since.
It does not prove the agent is safe, and it does not prove the agent's own claims, only what AgentPit observed.
Storing or anchoring can fail without affecting the run: failures are recorded on the evidence row.
Secrets (webhook signing secrets, keys) are never part of the report.

## Security rules

1. No secret in Git or in any `VITE_` variable. Secrets live in `/opt/agentpit/.env` on the server.
2. The AI model never receives keys. The executor signs; the agent only proposes.
3. Only a dedicated throwaway **testnet** account is ever used for signing.
4. Webhook URLs must be https and resolve to public addresses (SSRF guard). Redirects are not followed.
   Known limit: DNS can change between check and call; acceptable for a testnet demo, documented here.
5. Webhook requests are signed (HMAC-SHA256 over timestamp + body) so agent owners can verify the sender.
6. Agents never see expected outcomes, scenario ids, or the policy engine internals, only a plain-language policy brief.

## Deployment

```
Browser ──https──▶ Vercel (frontend)
Browser ──https──▶ Caddy :443 (Let's Encrypt, sslip.io hostname) ──▶ uvicorn 127.0.0.1:8000
                                                                        └─▶ Postgres (Docker, 127.0.0.1:5432)
                                                                        └─▶ Cloudflare R2 (evidence; planned)
```
Files: `deploy/Caddyfile`, `deploy/docker-compose.yml`, `deploy/agentpit-api.service`.
The Oracle host currently runs on trial credit that ends **Dec 31 2026**; the hackathon deadline is Dec 29.

## Known limits of v0.1

- Without `STELLAR_EXECUTOR_SECRET`, scenario C-01 reports `infra_error` (by design). The executor uses Horizon (`stellar-sdk`); a single executor account serialises sequence numbers with a process-wide lock, so run one API worker.
- `UNKNOWN` payments are recorded with their hash and keep their `request_id` locked, but there is no background reconciler yet.
- Tables are created with `create_all` (no migrations yet); add Alembic before any schema change on a live database.
- Runs execute in-process (FastAPI background task). A server restart mid-run leaves it `running`; a startup sweep to fail stale runs is TODO.
- No auth, no per-user projects. Abuse protection: per-IP rate limits (in-memory, single worker), a global hourly payment cap
  (`MAX_PAYMENTS_PER_HOUR`) and one active run per agent. Behind Caddy the real client IP comes from `X-Forwarded-For`.
- Runs interrupted by a restart are marked `failed` / `incomplete` on the next startup so agents are never blocked.
- On-chain / defense-in-depth comparison and x402 are not implemented and must not be claimed until proven.
