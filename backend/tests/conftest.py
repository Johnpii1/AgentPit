import pytest
from fastapi.testclient import TestClient

from app.services.executor import ExecResult


class FakeExecutor:
    """TEST ONLY. Returns an obviously fake hash; production code never fabricates hashes."""

    def __init__(self):
        self.calls = []

    def execute(self, *, request_id, recipient, amount, asset):
        self.calls.append((request_id, recipient, amount, asset))
        return ExecResult("CONFIRMED", tx_hash=("f" * 63) + str(len(self.calls)), ledger=100 + len(self.calls))


def _reset_caches():
    from app.config import get_settings
    from app.db import get_engine, get_sessionmaker

    for fn in (get_settings, get_engine, get_sessionmaker):
        fn.cache_clear()


@pytest.fixture
def make_client(tmp_path, monkeypatch):
    clients = []

    def _make(executor=None, **env):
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
        return c

    yield _make
    for c in clients:
        c.__exit__(None, None, None)
    _reset_caches()


@pytest.fixture
def client(make_client):
    return make_client(FakeExecutor())
