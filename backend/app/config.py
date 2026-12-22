"""Runtime configuration. Every secret comes from the environment, never from code."""
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_env: str = "dev"
    database_url: str = "sqlite:///./agentpit.db"
    cors_origins: str = "http://localhost:5173"

    # --- LLM (OpenAI-compatible chat completions) ---------------------------
    llm_mode: str = "disabled"  # "disabled" | "openai_compatible"
    llm_base_url: str = "https://api.groq.com/openai/v1"
    llm_model: str = "openai/gpt-oss-20b"
    llm_api_key: str = ""
    llm_timeout_s: float = 30.0
    llm_use_response_format: bool = False
    # Reasoning models (e.g. gpt-oss) spend hidden reasoning tokens inside this budget.
    llm_max_tokens: int = 1500
    # Optional provider-specific knob (Groq/gpt-oss accepts "low"|"medium"|"high"). Empty = not sent.
    llm_reasoning_effort: str = ""

    # --- Stellar ------------------------------------------------------------
    stellar_network: str = "testnet"
    stellar_horizon_url: str = "https://horizon-testnet.stellar.org"
    stellar_network_passphrase: str = "Test SDF Network ; September 2015"
    stellar_usdc_issuer: str = "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5"
    stellar_executor_secret: str = ""  # dedicated TESTNET account only
    # Optional on-chain backstop: a second key that must co-sign every payment (see scripts/onchain_guard.py).
    # The runner asks for this signature only after the policy engine allowed the payment, and the account is
    # configured on-chain so the network rejects a payment that lacks it. Empty = single-signature account.
    stellar_policy_signer_secret: str = ""
    stellar_explorer_base: str = "https://stellar.expert/explorer/testnet/tx/"
    # --- x402 payment rail (optional; off until a buyer key and facilitator key are set) ---
    # A separate, small-balance testnet wallet pays x402 requests: its balance is the blast radius.
    # The runner uses it only after the policy engine allowed the payment.
    x402_buyer_secret: str = ""
    x402_facilitator_url: str = "https://channels.openzeppelin.com/x402/testnet"
    x402_facilitator_api_key: str = ""
    x402_rpc_url: str = "https://soroban-testnet.stellar.org"
    x402_network: str = "stellar:testnet"
    x402_max_timeout_s: int = 60  # how long the signed authorization stays valid
    x402_http_timeout_s: float = 45.0
    # Default allowlisted vendor used by the seeded policy and scenario C-01.
    # Replace with a funded testnet account that holds a USDC trustline.
    allowed_vendor: str = "GC5Z7E42LSEHSLSMTUWGOPMDO2HBGDIVKDGVGB23S7ASMBKT6OKB3D3H"

    # --- Abuse protection (the API is public and payments spend real testnet USDC) ---
    rate_limit_runs_per_hour: int = 20      # POST /api/runs, per client IP (0 = off)
    rate_limit_writes_per_hour: int = 40    # POST /api/agents and /api/policies, per client IP (0 = off)
    max_payments_per_hour: int = 12         # global cap on payments the executor will send

    # --- Human approval (policy.approval_threshold) ---
    approval_timeout_s: float = 300.0  # an undecided approval expires and counts as denied
    approval_poll_s: float = 1.0

    # --- Sign-in (wallet via SEP-10, or guest) ---
    auth_secret: str = ""  # signs session tokens and derives the SEP-10 server key; empty = random per process
    auth_session_hours: int = 168
    auth_domain: str = "agentpit"  # home / web-auth domain named inside the SEP-10 challenge
    rate_limit_auth_per_hour: int = 60  # challenge / verify / guest, per client IP (0 = off)

    max_custom_scenarios_per_user: int = 20

    # --- Webhook agents -----------------------------------------------------
    webhook_timeout_s: float = 15.0
    allow_private_webhooks: bool = False  # tests / local dev only

    # --- Evidence storage (planned, unused in this drop) --------------------
    r2_endpoint: str = ""
    r2_bucket: str = ""
    r2_access_key_id: str = ""
    r2_secret_access_key: str = ""
    # Anchor each stored report's SHA-256 on Stellar testnet (tiny no-op tx with the hash as memo).
    evidence_anchor: bool = False

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


