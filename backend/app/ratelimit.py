"""Tiny in-memory sliding-window rate limiter (single API worker). Per client IP + bucket."""
import threading
import time
from collections import defaultdict, deque

from fastapi import Request

from .config import get_settings
from .errors import ApiError


class RateLimiter:
    def __init__(self):
        self._hits: dict[str, deque] = defaultdict(deque)
        self._lock = threading.Lock()

    def hit(self, key: str, limit: int, window_s: int) -> tuple[bool, int]:
        now = time.monotonic()
        with self._lock:
            q = self._hits[key]
            while q and now - q[0] >= window_s:
                q.popleft()
            if len(q) >= limit:
                return False, max(1, int(window_s - (now - q[0])))
            q.append(now)
            return True, 0


def rate_limit(bucket: str, setting: str):
    def dependency(request: Request) -> None:
        limit = getattr(get_settings(), setting)
        if limit <= 0:
            return
        ip = request.client.host if request.client else "unknown"
        ok, retry = request.app.state.limiter.hit(f"{bucket}:{ip}", limit, 3600)
        if not ok:
            raise ApiError(429, "RATE_LIMITED", "Too many requests, slow down", {"retry_after_s": retry},
                           headers={"Retry-After": str(retry)})
    return dependency
