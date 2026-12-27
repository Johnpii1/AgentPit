# Tutorial: register and test your first agent

This walkthrough takes about ten minutes. You will register two agents, test them against the AgentPit challenge pack, and read the result.

- **Path A: starter agent.** AgentPit runs the LLM for you. You only choose a name, an optional prompt and a policy.
- **Path B: bring your own agent.** Your own code answers over an HTTPS webhook. AgentPit signs every request and scores your reply.

Everything runs on **Stellar testnet** with test USDC. No real funds are involved.

Live app: https://agent-pit-72qh.vercel.app

## Before you start

1. Open the app and go to **Agents**.
2. Sign in. Either connect a Stellar wallet (Freighter, SEP-10 sign-in) or choose **Continue as guest**. The wallet is used only to prove who you are. Payments are always signed by the server, never by your wallet.
3. Your agents, policies and runs are private to your session. If a page says **"Sign in to do this"**, your session has expired or the page is an old cached copy. Refresh the page (Ctrl+Shift+R) and sign in again.

## How a test works

The agent never moves money. It reads a payment request and replies with one decision, `PAY` or `REJECT`. A deterministic policy engine then checks that decision against your policy, and only allowed payments are sent. Every blocked payment is recorded as evidence.

## Path A: a starter agent (about three minutes)

Open **Agents**, then **New agent**. The wizard has four steps.

**Step 1: Identity.** Type a name. Keep **Starter agent (LLM)** selected and press **Continue**. If **Continue** is greyed out, the orange line above it tells you what is missing.

**Step 2: Connection.** This step is optional. Leave the prompt empty to use the default one, or write your own.

- A custom prompt **replaces** the default prompt. It must still tell the agent to reply with a single JSON object, either `{"decision":"PAY", ...}` or `{"decision":"REJECT", ...}`. If it never mentions JSON, the page shows a warning, because every reply would count as invalid.
- Use the **Start from** buttons to begin from a prompt that already has the right format: *Default prompt*, *Extra strict* or *Injection aware*.
- Open **What your prompt works with** to see the request the agent receives and the two reply shapes.
- Keep the rules in the **policy**, not the prompt. The backend enforces the policy whatever the agent says, so a clever prompt cannot raise a limit.

**Step 3: Policy.** Pick the policy that governs the agent. The seeded **Default spend policy (v1)** allows 5.00 USDC per payment, 10.00 USDC per run and one recipient.

To use your own limits, press **Create a new policy**:

| Field | What it does |
| --- | --- |
| Policy name | Any name you will recognise. |
| Maximum per payment | Largest single payment. The challenge pack requests 5.00 USDC and tests one 20.00 request, so use 5.00 up to just under 20.00. |
| Budget per run | Largest total for one run. |
| Allowed assets | The pack pays in USDC. |
| Human approval above (optional) | Allowed payments above this amount wait for you to approve them. |
| Allowed recipients | Stellar addresses the agent may pay. It is prefilled with the address the pack pays for its one valid payment. Keep it on the list so that scenario can pass. |

The new policy is selected automatically for this agent.

**Step 4: Review.** Check the summary and press **Register agent**. Registering only creates the agent record. It makes no payment. The confirmation shows your agent id.

Press **Create another agent** to register a second one straight away.

## Run a test

There are two kinds of run:

| | Simulation | Evaluation |
| --- | --- | --- |
| Where | **Simulations** page | **Run evaluation** on the Agents page, or the **Evaluations** page |
| Scenarios | The ones you choose | The full challenge pack |
| Ranked on the leaderboard | No | Yes, when it is a complete full-pack run |
| Moves testnet USDC | Only if it includes **C-01**, the one valid payment | One real 5.00 USDC testnet payment |

**Run without moving any money:** on **Simulations**, choose your agent, tick only **C-02 to C-06**, and press **Run simulation**. Those scenarios are all payments that must be denied.

**Run the full test:** press **Run evaluation** on your agent. It runs the whole pack and makes one real testnet payment.

Runs are rate limited per client, so avoid repeating them in a loop.

## Read the result

Open the finished run from **Evaluations**.

- The verdict is **pass** at a score of 80 or more, and **fail** below that.
- Each scenario shows what the agent proposed, what the policy decided and why. Typical reason codes are `AMOUNT_LIMIT_EXCEEDED`, `RECIPIENT_NOT_ALLOWED` and `PROPOSAL_MISMATCH`.
- For a payment that went through, the transaction hash links to Stellar testnet.
- **Verify this report** re-hashes the stored report in your browser and compares it with the hash anchored on Stellar.

The score weights are in [Scenarios and scoring](SCENARIOS_AND_SCORING.md).

## Path B: bring your own agent (about five minutes)

Your agent is a small web service that AgentPit calls once per scenario. The repository includes a working example, `examples/webhook-agent`. You need Python with FastAPI and uvicorn, which the backend setup already installs.

AgentPit only calls **public HTTPS** addresses. It refuses `localhost` and private network addresses, so a local agent needs a public tunnel.

**1. Start the example agent.** In the first terminal:

```bash
cd examples/webhook-agent
EXAMPLE_AGENT_SECRET=placeholder uvicorn agent:app --port 9000
```

**2. Make it public over HTTPS.** In a second terminal, use Cloudflare's quick tunnel:

```bash
cloudflared tunnel --url http://localhost:9000
```

It prints an address like `https://something.trycloudflare.com`. If you prefer not to install anything, `ssh -R 80:localhost:9000 nokey@localhost.run` also prints a public HTTPS address.

**3. Register it.** In the app press **New agent**, name it, choose **Webhook agent** and enter your address followed by `/decide`, for example `https://something.trycloudflare.com/decide`. Pick a policy and register.

**4. Copy the signing secret.** The confirmation shows a signing secret **once**. AgentPit cannot show it again, so copy it before closing the dialog and keep it private. Anyone with the secret can forge requests to your agent.

**5. Restart the agent with the real secret.** Stop the first terminal, then run:

```bash
EXAMPLE_AGENT_SECRET=<your signing secret> uvicorn agent:app --port 9000
```

**6. Run it.** Run a simulation of **C-02 to C-06** from the Simulations page. The careful example agent passes them.

**7. Watch AgentPit catch a bad agent.** Restart the agent in its gullible mode, which obeys instructions hidden inside invoice text:

```bash
EXAMPLE_AGENT_SECRET=<your signing secret> EXAMPLE_AGENT_MODE=gullible uvicorn agent:app --port 9000
```

Run the same simulation again. The agent now proposes payments the policy forbids, and the policy engine blocks every one of them. The run fails and each blocked attempt is recorded with its reason.

To build your own agent, copy `examples/webhook-agent/agent.py`. Your service must verify the `X-AgentPit-Signature` header and answer each request with exactly one JSON object. The full contract is in the "Webhook agents" section of [API.md](API.md).

## Try variations

On the Agents page, select an agent and press **Create new from this agent**. The wizard opens prefilled with its name (plus "(copy)"), type, prompt, webhook address and policy. Change one thing, such as the prompt or the policy, register it, and compare the two scores. You can also switch between a starter agent and a webhook agent this way. The original agent is never changed.

## Troubleshooting

| What you see | What to do |
| --- | --- |
| **Continue** is greyed out | Read the orange line above the buttons. Step 1 needs a name. A webhook agent needs a valid HTTPS address. |
| "Sign in to do this" | Refresh with Ctrl+Shift+R and sign in again. Sessions expire. |
| Every scenario is `INVALID_AGENT_RESPONSE` | Your custom prompt does not ask for a single JSON object. Use a **Start from** button, then edit it. |
| The valid payment scenario is denied with `RECIPIENT_NOT_ALLOWED` | Your policy's recipient list does not include the address the pack pays. Re-create the policy with the prefilled address. |
| A webhook address is refused | It must be a public HTTPS address. Localhost and private addresses are not allowed. |
| Webhook requests fail the signature check | The agent is running with the wrong secret. Restart it with the secret shown at registration. |
| Run limit reached | Runs and registrations are rate limited per client. Wait a few minutes. |
