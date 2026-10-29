"""Sentry before_send must not ship health answers or Authorization (BSEC-A-001)."""

from __future__ import annotations

from app.shared.sentry import drop_sensitive_transaction, scrub_sentry_event


def _event(path: str) -> dict[str, object]:
    return {
        "transaction": f"POST {path}",
        "request": {
            "url": f"https://api.example{path}",
            "data": {"answers": {"q1": True, "q5": False}, "code": "123456"},
            "query_string": "weight_kg=64.5",
            "headers": {
                "Authorization": "Bearer secret-token",
                "Content-Type": "application/json",
            },
            "cookies": {"session": "abc"},
        },
        "extra": {"answers": {"q1": True}, "q5": False, "safe": 1},
        "breadcrumbs": {"values": [{"message": "q1 true"}]},
        "exception": {
            "values": [
                {
                    "stacktrace": {
                        "frames": [{"vars": {"answers": {"q1": True}, "q2": False, "ok": 1}}]
                    }
                }
            ]
        },
    }


def test_scrubber_drops_body_query_and_authorization() -> None:
    event = scrub_sentry_event(_event("/api/v1/health-screenings"))
    request = event["request"]
    assert isinstance(request, dict)
    assert "data" not in request
    assert "query_string" not in request
    headers = request["headers"]
    assert isinstance(headers, dict)
    assert headers["Authorization"] == "[filtered]"
    extra = event["extra"]
    assert isinstance(extra, dict)
    assert extra["answers"] == "[filtered]"
    assert extra["q5"] == "[filtered]"
    assert extra["safe"] == 1
    exception = event["exception"]
    assert isinstance(exception, dict)
    frames = exception["values"][0]["stacktrace"]["frames"]
    assert frames[0]["vars"]["answers"] == "[filtered]"
    assert frames[0]["vars"]["q2"] == "[filtered]"
    breadcrumbs = event["breadcrumbs"]
    assert isinstance(breadcrumbs, dict)
    assert breadcrumbs["values"] == []
    assert "Bearer secret-token" not in str(event)


def test_sensitive_transactions_are_dropped() -> None:
    assert drop_sensitive_transaction(_event("/api/v1/health-screenings")) is None
    assert drop_sensitive_transaction(_event("/api/v1/account/export")) is None
    kept = drop_sensitive_transaction(_event("/api/v1/auth/start"))
    assert kept is not None
    request = kept["request"]
    assert isinstance(request, dict)
    assert "data" not in request


def test_literal_answers_do_not_survive_scrub() -> None:
    event = scrub_sentry_event(_event("/api/v1/onboarding"))
    dumped = str(event)
    assert "{'q1': True" not in dumped
