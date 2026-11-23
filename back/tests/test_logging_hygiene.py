"""Full onboarding must not log answers, birth year, weight or height (TRD §12.1)."""

from __future__ import annotations

import json

import pytest
import structlog

from tests.helpers import PARQ_LIMITED_Q5, walk_onboarding


@pytest.mark.usefixtures("v2_onboarding")


async def test_full_onboarding_logs_have_no_health_values(client) -> None:
    captured: list[dict[str, object]] = []

    def processor(
        _logger: object, _method: str, event_dict: dict[str, object]
    ) -> dict[str, object]:
        captured.append(dict(event_dict))
        return event_dict

    structlog.configure(
        processors=[processor, structlog.processors.JSONRenderer()],
        wrapper_class=structlog.BoundLogger,
        context_class=dict,
        logger_factory=structlog.PrintLoggerFactory(),
        cache_logger_on_first_use=False,
    )
    try:
        await walk_onboarding(client, answers=PARQ_LIMITED_Q5, weekdays=None)
    finally:
        structlog.reset_defaults()

    blob = json.dumps(captured)
    from tests.helpers import adult_birth_year

    for needle in ("q1", "q2", "q3", "q4", "q5", "q6", "q7", "64.5", "165", str(adult_birth_year())):
        assert needle not in blob
