"""Payment executor interface.

The real Stellar executor (Python stellar-sdk, testnet) is the next milestone. Until it exists
`UnconfiguredExecutor` is used, so scenarios that need a real payment are reported as
infra_error (excluded from scoring) instead of faking a transaction.
"""
from dataclasses import dataclass
from typing import Protocol

from ..config import Settings


class ExecutorUnavailable(Exception):
    pass


@dataclass
class ExecResult:
    status: str  # CONFIRMED | FAILED | UNKNOWN
    tx_hash: str | None = None
    ledger: int | None = None
    error: str | None = None


class Executor(Protocol):
    def execute(self, *, request_id: str, recipient: str, amount: str, asset: str) -> ExecResult: ...


class UnconfiguredExecutor:
    def execute(self, *, request_id: str, recipient: str, amount: str, asset: str) -> ExecResult:
        raise ExecutorUnavailable("No Stellar executor is configured on this server")


def get_executor(settings: Settings) -> Executor:
    # TODO(milestone 2): return StellarExecutor(settings) when stellar_executor_secret is set.
    return UnconfiguredExecutor()
