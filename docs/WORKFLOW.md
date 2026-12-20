# How we work together

## Ownership

| Area                      | Owner   | Path                                 |
| ------------------------- | ------- | ------------------------------------ |
| Frontend                  | John    | `frontend/`                        |
| Backend, deploy, docs/API | Angelco | `backend/`, `deploy/`, `docs/` |

The API contract in `docs/API.md` + `docs/openapi.json` is the source of truth. The frontend
is built; John wires it to the contract. If the UI needs something the contract does not offer, **open an issue titled
`API request: …`**, do not invent fields. Angelco answers within a day and updates the docs first.

## Branches and PRs

- `main` is always deployable. For the final stretch of the hackathon we push straight to `main` (no PRs). Run `git pull --rebase origin main` before every push, and keep commits small.
- Backend changes must have `pytest` green before pushing. Frontend changes must have `npm run build` green before pushing.
- Do not edit each other's folders without telling the other person (see Ownership).
- Commit messages: imperative, short (`Add policy engine`, `Wire agents page to API`).
- No secrets, ever: `.env` is git-ignored; use `.env.example` for names only.

## Frontend integration steps (John)

1. Add `VITE_API_BASE_URL` (public URL only) to `frontend/.env.example`; read it in one `src/lib/api.ts`.
2. Run the backend locally (see README) and open `http://localhost:8000/docs` to try every endpoint.
3. Replace mock data page by page in this order: Agents → Policies → Simulations → Evaluations → Dashboard → Activity.
4. Use polling (1–2 s) for run progress; stop when `status` is `completed` or `failed`.
5. Show real states: `infra_error`, `not_applicable`, `incomplete` and `null` scores need explicit UI, not zeros.
6. Remove or label as "Planned" any control the backend does not enforce (see the vocabulary table in `docs/API.md`).
7. Never show a transaction hash that did not come from the API.

## Definition of done for a feature

Implemented → tested → documented in `docs/API.md` → listed correctly in the README feature-status table.

## Daily rhythm

Start: pull `main`, read `HANDOFF.md`. End: update `HANDOFF.md`, push the branch, open or update the PR.

## Milestones (deadline Dec 29 2026, 21:00 UTC+1)

| # | Milestone                                                                               | Owner          | Status                                                         |
| - | --------------------------------------------------------------------------------------- | -------------- | -------------------------------------------------------------- |
| 1 | Docs + API skeleton + policy engine + scoring + tests                                   | Angelco        | done                                                           |
| 2 | Stellar testnet proof: fund account, USDC trustline, real payment, tx lookup            | Angelco        | done                                                           |
| 3 | Deploy backend (Postgres, Caddy, systemd, HTTPS)                                        | Angelco        | done                                                           |
| 4 | Frontend wired to the live API                                                          | John + Angelco | done (Dec 19-20); homepage trimmed, wallet placeholder removed |
| 5 | LLM starter agent live (Groq), webhook agent, abuse protection, R2 evidence + anchoring | Angelco        | done                                                           |
| 6 | Hardening, README, demo video, submission                                               | both           | Dec 20-29                                                      |
