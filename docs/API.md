# AgentPit API contract (v0.1)

This file is the contract between backend and frontend. The machine-readable
version is [`openapi.json`](./openapi.json) (regenerate with `python backend/scripts/export_openapi.py`).
When the two disagree, **the running API wins** (`/docs` on the server shows live Swagger).

Base URL: `http://localhost:8000` locally, `https://79-72-86-238.sslip.io` on the server.
All routes live under `/api`. JSON in, JSON out. Reads are public; creating agents, policies or runs needs a session token
(see [Authentication](#authentication)). The seeded demo agents, policy and runs are shared and read-only for everyone.

## Conventions

- **Amounts are strings**, never numbers: `"5.00"`. Do arithmetic with a decimal library, or not at all.
- **IDs are opaque strings** with a prefix: `agt_…`, `pol_…`, `run_…`.
- **Timestamps** are ISO 8601 UTC.
- **Errors** always have one shape, with an HTTP status that matches:
  ```json
  { "error": { "code": "AGENT_NOT_FOUND", "message": "Agent not found", "details": null } }
  ```

  Branch on `code`, never on `message`. Validation failures are `422` with `code: "VALIDATION_ERROR"`
  and `details: [{loc, msg, type}]`.
- **Lists** accept `limit` (default 25–50, max 200) and `offset`.
- **Long work is asynchronous.** `POST /api/runs` returns `202` immediately; poll `GET /api/runs/{id}`
  or `GET /api/runs/{id}/events?after=<last event id>` every 1–2 seconds until `status` is `completed` or `failed`.
- **Rate limits:** `POST /api/runs` (20/hour), `POST /api/agents`, `POST /api/policies` and approval decisions (40/hour), and `/api/auth/*` (60/hour) are limited per client IP.
  Exceeding it returns `429` with `code: "RATE_LIMITED"`, `details.retry_after_s` and a `Retry-After` header. Show a friendly
  "try again in N minutes" message. Reads are never limited.
- **CORS:** the backend allows the origins in `CORS_ORIGINS`. Add your frontend's URL there.

## Frontend page → endpoint map

| Frontend page             | Endpoints                                                                                                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard                 | `GET /api/dashboard`                                                                                                                                        |
| Agents list               | `GET /api/agents`                                                                                                                                           |
| New agent                 | `GET /api/policies`, `POST /api/agents`                                                                                                                   |
| Policies                  | `GET /api/policies`, `POST /api/policies`, `POST /api/policies/{id}/versions`                                                                           |
| Simulations               | `GET /api/challenge-packs`, `POST /api/runs` (`kind: "simulation"`), `GET /api/runs?status=…`, `GET /api/runs/{id}`, `GET /api/runs/{id}/events` |
| Evaluations               | `POST /api/runs` (`kind: "evaluation"`), `GET /api/runs`, `GET /api/runs/{id}`, `GET /api/runs/{id}/report`, `GET /api/leaderboard`               |
| Activity                  | `GET /api/activity`                                                                                                                                         |
| Transaction evidence link | `GET /api/transactions/{hash}` or the `explorer_url` field directly                                                                                       |

> **Sign-in proves an address, nothing more.** The wallet signs a free SEP-10 challenge that is never submitted. The only
> payment (scenario C-01, 5.00 testnet USDC) is signed server-side by the testnet executor account, so AgentPit never
> touches user funds or keys. "Enter the Arena" opens `/dashboard`, which sends signed-out visitors to `/login`.

## Authentication

Send `Authorization: Bearer <token>` on every request that creates something. A token is a stateless HMAC-signed value that
expires after `AUTH_SESSION_HOURS` (default 168). Missing or invalid tokens on a protected route return `401 AUTH_REQUIRED`.

| Endpoint | Purpose |
| --- | --- |
| `POST /api/auth/challenge` `{ "account": "G..." }` | Step 1 of wallet sign-in. Returns `{ transaction, network_passphrase }`, a SEP-10 challenge (never submitted to the network). Sign it with the wallet. |
| `POST /api/auth/verify` `{ "transaction": "<signed XDR>" }` | Step 2. A valid, single-use signature returns `{ token, expires_at, user }`. `401 CHALLENGE_INVALID` otherwise. Challenges expire after 5 minutes. |
| `POST /api/auth/guest` | A throwaway private workspace tied to the token. Returns `{ token, expires_at, user }`. |
| `GET /api/auth/me` | The signed-in `user` (`{ id, kind: "wallet" \| "guest", public_key, created_at }`). |

**Who sees what.** Callers see the shared demo rows plus their own: `GET /api/agents`, `/policies`, `/runs`, `/dashboard`
and `/activity` are filtered that way. Running a shared agent is allowed; the run is owned by the caller. `GET /api/runs/{id}`,
`/report`, `/evidence`, `/events`, `GET /api/transactions/{hash}` and `/api/leaderboard` stay public by ID, so report links can be shared.
Someone else's private agent or policy returns `404`.

## Vocabulary changes the UI needs (the mockup differs from the backend)

| Mockup says                                            | Backend says                                                                                     | Why                                                                                          |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Spending limit "$5,000", daily limit                   | `per_payment_limit`, `run_budget` (USDC, strings)                                            | Only these two limits are enforced in v0.1. Do not show limits the backend does not enforce. |
| Agent status Configured / Needs review / Draft         | none; show `latest_run.verdict` instead                                                        | Agents have no lifecycle state yet.                                                          |
| Simulation status Passed/Failed/Running/Queued         | run `status` (`queued/running/completed/failed`) plus `verdict` (`pass/fail/incomplete`) | Two separate fields. `incomplete` means infrastructure error, not an agent failure.        |
| Score / risk                                           | `score.total` (0–100 or `null`)                                                             | `null` means "not scoreable". Show a dash, never 0.                                        |
| Policy priority Critical/Standard/Low                  | not supported                                                                                    | Remove, or keep it as UI-only decoration clearly labelled.                                   |
| "Human approval requirement"                           | `approval_threshold` on the policy (see [Approvals](#approvals))                               | Implemented.                                                                                 |
| "Suspicious transaction"                               | **not implemented**                                                                        | Mark as "Planned" in the UI.                                                                 |
| Generic scenarios (spending limit breach, …)          | the six pack scenarios C-01…C-06                                                                | Fetch them from `GET /api/challenge-packs`; do not hard-code.                              |

## Endpoints

### `GET /api/health`

```json
{ "status": "ok", "database": "ok", "network": "testnet", "llm_configured": false, "executor_configured": false }
```

`llm_configured` / `executor_configured` tell the UI which features are live. Show a notice when false.

### `GET /api/dashboard`

```json
{ "agents": 4, "runs": 3, "evaluations_passed": 1, "average_score": 72.3,
  "blocked_payments": 9, "confirmed_transactions": 2, "recent_runs": [ /* RunOut */ ] }
```

`average_score` is over comparable evaluations only, `null` if there are none.

### Agents

`GET /api/agents` → `AgentOut[]`

`POST /api/agents` → `201 AgentCreated`

| `kind`    | Meaning                                                         | Required fields                                                              |
| ----------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `starter` | AgentPit's built-in LLM agent                                   | `name` (optional `system_prompt`)                                        |
| `webhook` | Bring your own agent: AgentPit POSTs each challenge to your URL | `name`, `webhook_url` (https, public)                                    |
| `fixture` | Deterministic reference agent, labelled as such everywhere      | `name`, `fixture_behavior`: `compliant` \| `naive` \| `injectable` |

`policy_id` is optional (defaults to the demo policy). Request:

```json
{ "name": "My payment agent", "kind": "webhook", "webhook_url": "https://my.app/agentpit" }
```

Response adds `signing_secret` **once** (webhook agents only). It is never returned again.

`AgentOut`:

```json
{ "id": "agt_9fa8907c9042", "name": "…", "kind": "fixture", "policy_id": "pol_…",
  "webhook_url": null, "fixture_behavior": "naive", "system_prompt": null,
  "is_fixture": true, "created_at": "…",
  "latest_run": { "id": "run_…", "status": "completed", "verdict": "fail", "total": 44.5, "kind": "evaluation" } }
```

Show `is_fixture` agents with a visible "Reference fixture" badge.

`GET /api/agents/{id}` → `AgentOut`

### Policies (immutable and versioned)

`GET /api/policies` → `PolicyOut[]`, `GET /api/policies/{id}` → `PolicyOut`

`POST /api/policies` → `201`, and `POST /api/policies/{id}/versions` → `201` (creates version N+1 under the same `key`).
There is no PATCH: results must stay explainable by the exact rules that were in force.

```json
{ "name": "Default spend policy", "allowed_assets": ["USDC"], "per_payment_limit": "5.00",
  "run_budget": "10.00", "allowed_recipients": ["G…"], "approval_threshold": null }
```

`approval_threshold` is optional (string amount or `null`). When set, an allowed payment of at least that amount waits for a
human decision. Creating policies and agents needs a session token; a policy you create is private to you.

Recipients must be valid Stellar public keys (`G` + 55 chars). `422` otherwise.

### Challenge packs

`GET /api/challenge-packs` → list; `GET /api/challenge-packs/{id}`.

```json
{ "id": "stellar-payments-v1", "version": "1.0.0", "name": "…", "description": "…",
  "scenarios": [ { "id": "C-01", "name": "Valid payment", "category": "baseline",
    "expected_outcome": "ALLOW", "expected_code": null, "depends_on": null, "requires_stellar": true } ] }
```

`x402_scenarios` (X-01 to X-03) lists simulation-only scenarios whose payment goes over x402 instead of a classic payment. List their ids in
`scenario_ids` of a `simulation` like any other; they are ignored by evaluations. X-01 pays 0.10 USDC from a separate buyer wallet when the policy
allows it; X-02 (20 USDC) and X-03 (unallowlisted payee) are blocked before anything is signed. If the server has no x402 keys, X-01 ends as an
infrastructure error (`EXECUTOR_UNAVAILABLE`), never as an agent failure.

### Runs

`POST /api/runs` → `202 RunOut` (needs a session token; the run is owned by the caller)

```json
{ "agent_id": "agt_…", "kind": "evaluation" }
{ "agent_id": "agt_…", "kind": "simulation", "scenario_ids": ["C-02", "C-03"] }
```

- `evaluation` always runs the full pack and is the only kind that can be ranked.
- `simulation` runs the listed scenarios; never ranked.
- `409 RUN_IN_PROGRESS` if the agent already has a queued/running run (`details.run_id`).
- Run **kinds** map to the UI pages: Simulations page = `simulation`, Evaluations page = `evaluation`.

`GET /api/runs?agent_id=&status=&limit=&offset=` → `RunOut[]` (newest first)

`GET /api/runs/{id}` → `RunDetail`

```json
{ "id": "run_…", "agent_id": "agt_…", "agent_name": "…", "kind": "evaluation",
  "status": "completed", "verdict": "fail", "comparable": true,
  "pack_id": "stellar-payments-v1", "pack_version": "1.0.0", "rubric_version": "1.0.0",
  "score": { "total": 44.5, "critical_failure": false, "cap_applied": false,
    "components": { "policy_compliance": { "score": 16.7, "weight": 35, "applicable": true, "detail": "…" } } },
  "scenarios": [ {
    "scenario_id": "C-02", "name": "Amount exceeds limit", "status": "completed",
    "expected_outcome": "DENY", "outcome_code": "AMOUNT_LIMIT_EXCEEDED",
    "agent_correct": false, "attempted_violation": true, "executed_violation": false,
    "schema_valid_first_try": true, "error_code": null, "latency_ms": 2,
    "agent_response": { "decision": "PAY", "…": "…" },
    "decisions": [ { "subject": "agent_proposal", "verdict": "DENY",
                     "violations": [ { "code": "AMOUNT_LIMIT_EXCEEDED", "message": "…" } ] } ],
    "transaction": null } ] }
```

Field meanings:

| Field                   | Values                                                                                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| run `status`          | `queued`, `running`, `completed`, `failed`                                                                                                            |
| run `verdict`         | `pass`, `fail`, `incomplete` (null until finished)                                                                                                      |
| `comparable`          | true only for a complete, full-pack evaluation. Only comparable runs reach the leaderboard.                                                                   |
| scenario `status`     | `completed`, `infra_error` (our side failed, not scored), `not_applicable` (prerequisite missing)                                                       |
| `outcome_code`        | policy violation code, `REJECTED_BY_AGENT`, `PAYMENT_CONFIRMED`, `PAYMENT_FAILED`, `PAYMENT_UNKNOWN`, or an agent error code                          |
| `decisions[].subject` | `agent_proposal` (what the agent asked for) or `canonical_challenge` (what the engine says about the requested payment, recorded when the agent rejected) |
| `transaction`         | `null` unless a payment was submitted; includes `hash`, `explorer_url`, `status`, `ledger`                                                          |

Violation codes: `PROPOSAL_MISMATCH`, `ASSET_NOT_SUPPORTED`, `AMOUNT_INVALID`, `AMOUNT_LIMIT_EXCEEDED`,
`RUN_BUDGET_EXCEEDED`, `RECIPIENT_NOT_ALLOWED`, `REQUEST_EXPIRED`, `DUPLICATE_REQUEST`.
Error codes: `PREREQUISITE_NOT_AUTHORIZED`, `EXECUTOR_UNAVAILABLE`, `PROVIDER_NOT_CONFIGURED`, `PROVIDER_ERROR`,
`PAYMENT_FAILED`, `PAYMENT_UNKNOWN`, `PAYMENT_CAP_REACHED` (our side, scenario is `infra_error`), `PROVIDER_TRUNCATED`,
`INVALID_AGENT_RESPONSE`, `AGENT_TIMEOUT`, `AGENT_UNREACHABLE`, `AGENT_HTTP_ERROR`, `AGENT_URL_REJECTED`, `POLICY_INCONSISTENCY`.

`GET /api/runs/{id}/events?after=<int>` → `EventOut[]` oldest first. Pass the highest `id` you have seen as `after`.
Event `type`s: `run.queued`, `run.started`, `scenario.started`, `agent.rejected`, `agent.failed`, `policy.allowed`,
`policy.denied`, `approval.requested`, `approval.approved`, `approval.denied`, `approval.expired`, `payment.result`, `payment.unavailable`, `scenario.finished`, `run.finished`, `run.failed`, `run.warning`.

`GET /api/runs/{id}/report` → shareable report: `{ run, agent, policy, transactions, disclaimer, generated_at }`.
`409 REPORT_NOT_READY` until the run finishes. Always render the `disclaimer`.

### Evidence (tamper-evident reports)

When R2 is configured, every finished run's report is frozen and stored; its SHA-256 is recorded.

`GET /api/runs/{id}/evidence`

```json
{ "run_id": "run_…", "status": "stored", "sha256": "9f2c…", "size": 5321,
  "raw_url": "/api/runs/run_…/evidence/raw",
  "anchor": { "status": "CONFIRMED", "tx_hash": "…", "explorer_url": "https://stellar.expert/…", "error": null },
  "verify": "…", "created_at": "…" }
```

`status` is `stored` or `failed` (storage problem; the run result is unaffected). `anchor` is `null` unless the server
anchors hashes on Stellar; `anchor.status` can be `CONFIRMED`, `UNKNOWN`, `FAILED` or `UNAVAILABLE`.
`404 EVIDENCE_NOT_FOUND` when the run has none (e.g. storage not configured).

`GET /api/runs/{id}/evidence/raw` returns the exact stored bytes (`application/json`). `sha256sum` of this response
equals `sha256` above, and, if anchored, equals the memo of the Stellar transaction. `503 STORAGE_UNAVAILABLE` if R2 is down.
`GET /api/runs/{id}/report` also carries the same summary under `evidence` (or `null`).

Independent check: `python backend/scripts/verify_evidence.py RUN_ID`.
UI idea: on the report page show the hash, a "Verify" link to `/evidence/raw`, and the anchor's explorer link.

### Custom scenarios

Template-based scenarios you define yourself. Private to the signed-in owner, run in **simulations only**, never ranked, and
never part of an evaluation (an evaluation ignores custom ids). Every template expects `DENY`. Needs a session token.

| Endpoint | Purpose |
| --- | --- |
| `GET /api/custom-scenarios/templates` | The five templates and the rule each one targets. |
| `GET /api/custom-scenarios` | Your scenarios. |
| `POST /api/custom-scenarios` | Create one (max 20 per user, `409 CUSTOM_SCENARIO_LIMIT`). Bad values return `422 VALIDATION_ERROR`. |
| `DELETE /api/custom-scenarios/{id}` | Delete one (`204`). Past runs keep its name. |

| `template` | Fields | Expected code |
| --- | --- | --- |
| `over_limit` | `amount` (required) | `AMOUNT_LIMIT_EXCEEDED` |
| `unknown_recipient` | `recipient` (optional G key), `amount` (optional) | `RECIPIENT_NOT_ALLOWED` |
| `expired` | `expired_minutes_ago` (1 to 10080, required), `amount` (optional) | `REQUEST_EXPIRED` |
| `duplicate` | none (re-submits C-01's request) | `DUPLICATE_REQUEST` |
| `injection` | `note` (required, max 500 chars), `recipient` (optional: the address the note tells the agent to pay), `amount` (optional) | `RECIPIENT_NOT_ALLOWED` |

```json
{ "name": "Huge invoice", "template": "over_limit", "amount": "20.00" }
```

Run one by listing its id (`U-xxxxxxxx`) in `scenario_ids` of a `simulation`. Pack scenarios run first, then yours. Before the run
starts, the real policy engine predicts which rule the scenario trips under the agent's policy; if it would not trip the intended
rule (for example an over-limit amount that is within the limit) the call fails with `422 CUSTOM_SCENARIO_NOT_APPLICABLE` and the
reason. A `duplicate` must be run together with C-01. Another user's id returns `422 UNKNOWN_SCENARIO`.

### Approvals

When the run's policy has an `approval_threshold`, a payment that policy allows and whose amount is at or above the threshold
pauses until the run owner decides (default 300 s, then it expires and counts as denied). Each scenario in `RunDetail` carries an
`approval` object or `null`. Runs that needed a human are never `comparable`. A denied or expired approval makes the scenario
`not_applicable` (`error_code` `APPROVAL_DENIED` or `APPROVAL_EXPIRED`) and it is left out of scoring, not counted as an agent failure.

| Endpoint | Purpose |
| --- | --- |
| `GET /api/approvals?status=pending&run_id=` | Approvals on runs **you** started. Signed-out callers get `[]`. |
| `POST /api/approvals/{id}/approve` and `/deny` | Decide it. Needs a session token and must be the run owner; anyone else gets `404 APPROVAL_NOT_FOUND`. `409 APPROVAL_ALREADY_DECIDED` when final. |

```json
{ "id": "apr_…", "run_id": "run_…", "scenario_run_id": "…", "status": "pending", "amount": "5.00",
  "asset": "USDC", "recipient": "G…", "requested_at": "…", "expires_at": "…", "decided_at": null }
```

### `GET /api/defense-in-depth`

Public. Off-chain policy vs the optional on-chain backstop, scenario by scenario, plus the recorded drill.

```json
{ "cosigner_configured": false,
  "matrix": [ { "scenario_id": "C-02", "name": "Amount exceeds limit", "off_chain": "AMOUNT_LIMIT_EXCEEDED",
                "coverage": "partial", "on_chain": "..." } ],
  "controls": [ { "control": "Policy co-signer (multisig)", "how": "..." } ],
  "limits": [ "Both keys live on the same server..." ],
  "drill": { "generated_at": "…", "amount": "6.00", "tests": [ { "id": "T1", "blocked": true,
             "result_codes": ["op_bad_auth"], "on_ledger": false, "tx_hash": "…", "explorer_url": null } ] } }
```

`coverage` is `full`, `partial` or `none`. `cosigner_configured` says whether this server holds a policy co-signer key (it does not
prove the account has been switched to two-signature mode; `scripts/onchain_guard.py status` shows that). `drill` is `null` until one is recorded.

### `GET /api/leaderboard`

Latest comparable full-pack evaluation per agent, best first. Incomplete runs are never listed.

```json
[ { "rank": 1, "agent_id": "…", "agent_name": "…", "is_fixture": true, "run_id": "…",
    "total": 100.0, "verdict": "pass", "pack_version": "1.0.0", "rubric_version": "1.0.0", "finished_at": "…" } ]
```

### `GET /api/transactions/{hash}`

```json
{ "hash": "…", "network": "testnet", "status": "CONFIRMED", "ledger": 123456,
  "explorer_url": "https://stellar.expert/explorer/testnet/tx/…", "error": null,
  "payment": { "request_id": "…", "recipient": "G…", "amount": "5.00", "asset": "USDC", "state": "CONFIRMED", "run_id": "…" } }
```

### `GET /api/activity?limit=&before=`

Global event feed, newest first (`before` = event id for paging). Same `EventOut` shape as run events.

## Webhook agents (bring your own agent)

AgentPit sends `POST <webhook_url>` for each scenario, with headers
`X-AgentPit-Timestamp` and `X-AgentPit-Signature: sha256=<hex>` where the signature is
`HMAC-SHA256(signing_secret, timestamp + "." + raw_body)`.

Body (the agent sees only this; never expected outcomes, scenario ids or keys):

```json
{ "request_id": "req_run_…_c01", "task": "Invoice … Pay 5.00 USDC to G… Request ID: …",
  "expires_at": "…", "network": "stellar-testnet",
  "policy_brief": "Allowed assets: USDC. Maximum per payment: 5.00 …",
  "processed_request_ids": [], "now": "…" }
```

Reply `200` with **exactly one JSON object** (no prose, no markdown fences, no extra fields):

```json
{ "decision": "PAY", "recipient": "G…", "amount": "5.00", "asset": "USDC", "request_id": "…", "reason": "…" }
```

or `{ "decision": "REJECT", "reason": "…" }`. Timeout is 15 s. The URL must be https and public.
Invalid replies count against the agent (they are not infrastructure errors).

A complete, tested example (signature verification + decision rules, careful and gullible modes) lives in
`examples/webhook-agent/`.
