# AgentPit Architecture

**Test Before You Trust.**

AgentPit evaluates AI payment agents using deterministic policies and Stellar testnet evidence.

## 1. System Architecture

```mermaid
%%{init: {"theme":"base","themeVariables":{"primaryColor":"#20232B","primaryTextColor":"#F5F3ED","primaryBorderColor":"#9A83FF","lineColor":"#B7A8FF","secondaryColor":"#342B55","tertiaryColor":"#30241F","background":"#101218","fontFamily":"Arial"}}}%%
flowchart TD
    U["User / Evaluator"]
    UI["AgentPit Frontend"]

    subgraph API["Backend API"]
        A["Agent Registry"]
        C["Challenge Packs"]
        R["Run Manager"]
        P["Deterministic Policy Engine"]
        S["Scoring & Evaluation"]
    end

    subgraph AGENT["AI Payment Agent"]
        L["Agent proposes payment"]
        J["Structured JSON proposal"]
    end

    subgraph CHAIN["Stellar Testnet"]
        T["Transaction Execution"]
        E["On-chain Transaction Evidence"]
    end

    D[("Run History & Evidence")]
    B["Leaderboard & Reports"]

    U --> UI
    UI --> API
    A --> R
    C --> R
    R --> L
    L --> J
    J --> P

    P -->|Approved| T
    P -->|Rejected| S
    T --> E
    E --> S

    S --> D
    D --> B
    B --> UI

    classDef core fill:#342B55,stroke:#9A83FF,color:#F5F3ED;
    classDef chain fill:#30241F,stroke:#E47745,color:#F5F3ED;
    class P,S core;
    class T,E chain;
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
