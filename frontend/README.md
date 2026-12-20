# AgentPit frontend

Vite + React + TypeScript + Tailwind. Talks to the AgentPit API only; it holds no secrets and no wallet keys.

```bash
cd frontend
cp .env.example .env     # set VITE_API_BASE_URL (live: https://79-72-86-238.sslip.io)
npm install
npm run dev              # http://localhost:5173
npm run build            # must be green before pushing
```

- API client: `src/lib/api.ts` (contract in `docs/API.md`).
- Landing page: `src/pages/HomePage.tsx` (Hero, Problem, How it works, Challenge arena, On-chain proof, FAQ, CTA).
- App pages: Dashboard, Agents, Policies, Simulations, Evaluations, Activity, Settings, report page.
- There is no wallet connection by design: the server signs the single testnet payment (scenario C-01).
