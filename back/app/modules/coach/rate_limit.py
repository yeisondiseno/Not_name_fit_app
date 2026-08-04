import time
from collections import defaultdict, deque
from uuid import UUID


class RateLimiter:
    def __init__(self, max_calls: int, window_seconds: int) -> None:
        self.max_calls = max_calls
        self.window_seconds = window_seconds
        self._events: dict[str, deque[float]] = defaultdict(deque)

    def allow(self, key: str) -> bool:
        now = time.monotonic()
        bucket = self._events[key]
        while bucket and now - bucket[0] > self.window_seconds:
            bucket.popleft()
        if len(bucket) >= self.max_calls:
            return False
        bucket.append(now)
        return True


coach_rate_limiter = RateLimiter(max_calls=20, window_seconds=60)
auth_rate_limiter = RateLimiter(max_calls=10, window_seconds=60)
verify_rate_limiter = RateLimiter(max_calls=10, window_seconds=300)


def check_coach_rate(user_id: UUID) -> bool:
    return coach_rate_limiter.allow(str(user_id))


def check_auth_rate(identifier: str) -> bool:
    return auth_rate_limiter.allow(identifier.lower())


def check_verify_rate(identifier: str) -> bool:
    return verify_rate_limiter.allow(f"verify:{identifier.lower()}")
