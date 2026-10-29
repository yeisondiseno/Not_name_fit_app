"""Sentry scrubber (TRD §14.2.5, BSEC-A-001). Pure functions so they can be unit-tested."""

from __future__ import annotations

from typing import Any
from urllib.parse import urlparse

SENSITIVE_PREFIXES = (
    "/api/v1/onboarding",
    "/api/v1/health-screenings",
    "/api/v1/profile",
    "/api/v1/account",
)

FILTERED_HEADERS = frozenset({"authorization", "cookie", "x-cron-secret"})

# Names that must never appear as keys in a shipped event (health answers, OTP).
STRIP_KEYS = frozenset(
    {
        "answers",
        "q1",
        "q2",
        "q3",
        "q4",
        "q5",
        "q6",
        "q7",
        "code",
        "dev_code",
        "identifier",
        "weight_kg",
        "height_cm",
        "birth_year",
        "authorization",
    }
)


def request_path(event: dict[str, Any]) -> str:
    request = event.get("request")
    if not isinstance(request, dict):
        return str(event.get("transaction") or "")
    url = str(request.get("url") or "")
    parsed = urlparse(url)
    path = parsed.path or url
    transaction = str(event.get("transaction") or "")
    return path or transaction


def path_is_sensitive(path: str) -> bool:
    return any(path.startswith(prefix) or prefix in path for prefix in SENSITIVE_PREFIXES)


def _scrub_headers(headers: Any) -> None:
    if isinstance(headers, dict):
        for key in list(headers):
            if str(key).lower() in FILTERED_HEADERS:
                headers[key] = "[filtered]"
        return
    if isinstance(headers, list):
        for item in headers:
            if isinstance(item, (list, tuple)) and len(item) >= 2:
                if str(item[0]).lower() in FILTERED_HEADERS:
                    item[1] = "[filtered]"  # type: ignore[index]


def _drop_sensitive_keys(obj: Any) -> None:
    if isinstance(obj, dict):
        for key in list(obj):
            if str(key).lower() in STRIP_KEYS:
                obj[key] = "[filtered]"
            else:
                _drop_sensitive_keys(obj[key])
        return
    if isinstance(obj, list):
        for item in obj:
            _drop_sensitive_keys(item)


def scrub_sentry_event(event: dict[str, Any], _hint: dict[str, Any] | None = None) -> dict[str, Any]:
    """Drop bodies, query strings, secrets and health keys. Always returns the event (errors still ship)."""
    request = event.get("request")
    if isinstance(request, dict):
        request.pop("data", None)
        request.pop("query_string", None)
        request.pop("cookies", None)
        request.pop("env", None)
        _scrub_headers(request.get("headers"))
    breadcrumbs = event.get("breadcrumbs")
    if isinstance(breadcrumbs, dict):
        values = breadcrumbs.get("values")
        if isinstance(values, list) and path_is_sensitive(request_path(event)):
            breadcrumbs["values"] = []
        else:
            _drop_sensitive_keys(values)
    elif isinstance(breadcrumbs, list) and path_is_sensitive(request_path(event)):
        event["breadcrumbs"] = []
    extra = event.get("extra")
    if isinstance(extra, dict):
        extra.pop("sys.argv", None)
        _drop_sensitive_keys(extra)
    _drop_sensitive_keys(event.get("exception"))
    _drop_sensitive_keys(event.get("contexts"))
    return event


def drop_sensitive_transaction(
    event: dict[str, Any], hint: dict[str, Any] | None = None
) -> dict[str, Any] | None:
    """Do not sample performance traces on health/account routes."""
    if path_is_sensitive(request_path(event)):
        return None
    return scrub_sentry_event(event, hint)
