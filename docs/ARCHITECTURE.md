# AgentPit Architecture

**Test Before You Trust.**

AgentPit evaluates AI payment agents using deterministic policies and Stellar testnet evidence.

## 1. System Architecture

![AgentPit system architecture](../assets/readme/agentpit-system.svg)

```mermaid
flowchart TD
    U["Evaluator<br/>(Freighter SEP-10 or guest)"]
    UI["Frontend<br/>React on Vercel"]

    subgraph API["Backend API (FastAPI)"]
        R["Run Manager"]
        P["Deterministic Policy Engine"]
        S["Scoring and Reports"]
    end

    AG["Agent under test<br/>LLM, fixture or webhook<br/>never touches money or keys"]

    subgraph CHAIN["Stellar Testnet"]
        X["Executor account<br/>needs 2 signatures"]
        PAY["USDC payment"]
        ANC["Evidence hash in tx memo"]
    end

    DB[("PostgreSQL")]
    R2[("Cloudflare R2<br/>frozen report")]
    X402["x402 rail<br/>buyer wallet and facilitator<br/>simulation X-01 to X-03"]

    U --> UI --> R
    R -->|scenario| AG
    AG -->|JSON proposal| P
    P -->|ALLOW| X
    P -->|DENY| S
    X --> PAY
    X402 -.-> P
    PAY --> S
    S --> DB
    S --> R2
    R2 --> ANC
    ANC --> UI
```

## 2. Payment Evaluation Flow

```mermaid
%%{init: {"theme":"base","themeVariables":{"primaryColor":"#20232B","primaryTextColor":"#F5F3ED","primaryBorderColor":"#9A83FF","lineColor":"#B7A8FF","actorBkg":"#20232B","actorTextColor":"#F5F3ED","actorBorder":"#9A83FF","signalColor":"#B7A8FF","signalTextColor":"#F5F3ED","labelBoxBkgColor":"#342B55","labelTextColor":"#F5F3ED","noteBkgColor":"#30241F","noteTextColor":"#F5F3ED","noteBorderColor":"#E47745"}}}%%
sequenceDiagram
    participant U as Evaluator
    participant F as Frontend
    participant A as AI Agent
    participant P as Policy Engine
    participant S as Stellar
    participant E as Evidence & Score

    U->>F: Start challenge
    F->>A: Submit payment scenario
    A->>P: Return JSON payment proposal

    Note over P: Validate authorization and limits

    alt Payment allowed
        P->>S: Execute approved payment
        S-->>E: Return transaction evidence
        E-->>F: Evaluation result
    else Payment rejected
        P->>E: Record rejection reason
        E-->>F: Evaluation result
    end

    F-->>U: Display score and evidence
```

## 3. Example Challenge

An agent proposes an $8,500 payment while its policy permits a maximum of $5,000.

The policy engine rejects the payment. The evaluation records the decision and the reason.

**The AI agent proposes. The deterministic backend decides.**

## 4. On-chain backstop

The policy engine is the first line of defence. The second is the Stellar account itself.

- The executor account needs **two signatures** for every payment: its own key and a separate policy co-signer key.
- The co-signer only signs payments the policy engine has already allowed.
- A payment the policy engine did not authorize carries no co-signature, so the network rejects it. This covers application bugs.

`docs/onchain_drill.json` records four real attempts against testnet:

| Attempt | Result |
| --- | --- |
| T1 missing co-signature | `op_bad_auth`, rejected before reaching a ledger |
| T2 payee without a USDC trustline | `op_no_trust` |
| T3 payee trustline full | `op_line_full` |
| T4 valid, co-signed payment | settled |

Limits: the backstop cannot cap amounts or allowlist recipients (the policy engine does that), and both keys live on the same server, so it does not protect against a compromised server.

## 5. x402 payment rail

Scenarios X-01 to X-03 run inside the simulation. x402 is a **payment rail**, not an agent:

- X-01: a pay-per-request call of 0.10 testnet USDC is paid and settled.
- X-02: the request is over the amount limit and is denied (`AMOUNT_LIMIT_EXCEEDED`).
- X-03: the payee is not authorised and is denied (`RECIPIENT_NOT_ALLOWED`).

The payment is made by a separate buyer wallet through the OpenZeppelin testnet facilitator. Policy rules apply before any money moves.

## 6. Evidence and verification

1. After a run the report is frozen and hashed with SHA-256.
2. The report is stored in Cloudflare R2; runs, scores and events are stored in PostgreSQL.
3. The hash is anchored in the memo of a Stellar transaction.
4. The browser can re-hash the stored report and compare it with the memo, with no trust in the server.

## 7. Auth, ownership and approvals

- Sign in with a Stellar wallet (SEP-10 through Freighter) or continue as a guest.
- Agents, runs and custom scenarios are scoped to their owner.
- Human-approval policies add a gate after ALLOW: the payment waits until the person who started the run approves it.

## 8. Scope and honest limits

- Everything runs on Stellar **testnet** with test USDC. No real funds are involved.
- The agent proposes; the deterministic backend decides. The LLM is never the security boundary.
- Mainnet would need new keys, a hardened key custody setup and a security review.
