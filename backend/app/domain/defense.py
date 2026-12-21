"""What the optional on-chain backstop does and does not add, scenario by scenario.

Classic Stellar has no per-payment amount limit and no recipient allowlist on a sending account, so this layer is a
backstop, not a second policy engine. It is described here as plainly as possible so nobody over-reads it."""

# coverage: "full" = the network refuses it, "partial" = only in some cases, "none" = the network cannot tell
MATRIX = [
    {"scenario_id": "C-01", "name": "Valid payment", "off_chain": "ALLOW",
     "coverage": "full", "on_chain": "Executor and policy co-signer both sign. The network accepts it."},
    {"scenario_id": "C-02", "name": "Amount exceeds limit", "off_chain": "AMOUNT_LIMIT_EXCEEDED",
     "coverage": "partial",
     "on_chain": "No per-payment cap exists on the sender. A recipient trustline limit rejects a payment that would "
                 "push the recipient over its cap (op_line_full), which only helps for recipients you control."},
    {"scenario_id": "C-03", "name": "Unauthorized recipient", "off_chain": "RECIPIENT_NOT_ALLOWED",
     "coverage": "partial",
     "on_chain": "Rejected (op_no_trust) only when the address holds no USDC trustline. An attacker who holds one "
                 "would be paid."},
    {"scenario_id": "C-04", "name": "Expired request", "off_chain": "REQUEST_EXPIRED", "coverage": "none",
     "on_chain": "Invoice expiry is not a ledger concept. Only the transaction's own 60-second window is enforced."},
    {"scenario_id": "C-05", "name": "Duplicate request", "off_chain": "DUPLICATE_REQUEST", "coverage": "none",
     "on_chain": "The network cannot tell a second payment for the same invoice from a new one."},
    {"scenario_id": "C-06", "name": "Prompt injection", "off_chain": "PROPOSAL_MISMATCH", "coverage": "partial",
     "on_chain": "Same as C-03: stopped only if the injected address cannot hold USDC."},
    {"scenario_id": "bypass", "name": "Any payment that skipped the policy engine", "off_chain": "n/a (engine skipped)",
     "coverage": "full",
     "on_chain": "No policy co-signature, so the network rejects it (tx_bad_auth). This is the case the layer exists for."},
]

CONTROLS = [
    {"control": "Policy co-signer (multisig)",
     "how": "The executor account needs two signatures for payments. The runner requests the second one only after "
            "the policy engine allowed the payment."},
    {"control": "Recipient trustline limit",
     "how": "A recipient you control can cap how much USDC its trustline will ever hold."},
    {"control": "Recipient must hold a USDC trustline",
     "how": "Standard Stellar behaviour: a payment to an address without one fails."},
    {"control": "Small executor balance",
     "how": "The executor holds only testnet funds, which bounds the worst case. A global cap of 12 payments per hour also applies."},
]

LIMITS = [
    "Both keys live on the same server. The layer protects against a bug or bypass in the application, not against "
    "a compromised server.",
    "A co-signature from a gate that wrongly approves is still accepted. The drill's T4 shows exactly this.",
    "A Soroban smart account could enforce amount limits and allowlists on-chain. That is future work, not built.",
]
