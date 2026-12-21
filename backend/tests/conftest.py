import pytest
from fastapi.testclient import TestClient

from app.services.executor import ExecResult


class FakeExecutor:
    """TEST ONLY. Returns an obviously fake hash; production code never fabricates hashes."""

    def __init__(self):
        self.calls = []

    def execute(self, *, request_id, recipient, amount, asset, policy_cosign=False):
        self.calls.append((request_id, recipient, amount, asset))
        self.cosigned = getattr(self, "cosigned", []) + [policy_cosign]
        return ExecResult("CONFIRMED", tx_hash=("f" * 63) + str(len(self.calls)), ledger=100 + len(self.calls))


@pytest.fixture(autouse=True)
def _isolated_environment(tmp_path, monkeypatch):
    """Tests must never read a developer's real backend/.env (secrets!) or touch any network.
    Run from an empty directory so `.env` is not found, and blank every secret-bearing setting."""
    monkeypatch.chdir(tmp_path)
    for key in ("STELLAR_EXECUTOR_SECRET", "STELLAR_POLICY_SIGNER_SECRET", "LLM_API_KEY", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY"):
        monkeypatch.setenv(key, "")
    monkeypatch.setenv("LLM_MODE", "disabled")
    monkeypatch.delenv("ALLOWED_VENDOR", raising=False)
    monkeypatch.delenv("DATABASE_URL", raising=False)


def _reset_caches():
    from app.config import get_settings
    from app.db import get_engine, get_sessionmaker

    for fn in (get_settings, get_engine, get_sessionmaker):
        fn.cache_clear()


@pytest.fixture
def make_client(tmp_path, monkeypatch):
    clients = []

    def _make(executor=None, login=True, **env):
        monkeypatch.setenv("DATABASE_URL", f"sqlite:///{tmp_path}/t{len(clients)}.db")
        monkeypatch.setenv("ALLOW_PRIVATE_WEBHOOKS", "true")
        for k, v in env.items():
            monkeypatch.setenv(k, v)
        _reset_caches()
        from app.main import create_app

        app = create_app()
        if executor is not None:
            app.state.executor_factory = lambda settings: executor
        c = TestClient(app)
        c.__enter__()
        clients.append(c)
        if login:  # most tests act as a signed-in guest; pass login=False to act as a stranger
            c.headers["Authorization"] = "Bearer " + c.post("/api/auth/guest").json()["token"]
        return c

    yield _make
    for c in clients:
        c.__exit__(None, None, None)
    _reset_caches()


@pytest.fixture
def client(make_client):
    return make_client(FakeExecutor())


