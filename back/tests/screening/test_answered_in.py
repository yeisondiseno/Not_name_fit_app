"""Health screening answered_in (TRD §7.15)."""

from __future__ import annotations

import uuid

import pytest
from sqlalchemy import text

from tests.helpers import (
    API,
    PARQ_CLEARED,
    auth_client_headers,
    iso_now,
    post_consent,
    start_and_verify,
)
from tests.onboarding.test_v3 import _adult_birth_date  # noqa: PLC2701


@pytest.fixture()
def v3_flags(monkeypatch: pytest.MonkeyPatch) -> None:
    from app.config import get_settings

    settings = get_settings()
    merged = dict(settings.feature_flags)
    merged["v3_onboarding_minimal"] = True
    monkeypatch.setattr(settings, "feature_flags", merged)


async def test_answered_in_required_after_onboarding(client, v3_flags, session) -> None:
    tokens = await start_and_verify(client)
    await post_consent(client, tokens)
    await client.patch(
        f"{API}/onboarding",
        headers=auth_client_headers(tokens),
        json={
            "screen": 1,
            "values": {
                "sex": "female",
                "birth_date": _adult_birth_date(),
                "weight": {"value": 68.0, "unit": "kg"},
                "height": {"value": 170.0, "unit": "cm"},
                "unit_system": "metric",
            },
            "client_updated_at": iso_now(),
        },
    )
    missing = await client.post(
        f"{API}/health-screenings",
        headers=auth_client_headers(tokens),
        json={
            "client_id": str(uuid.uuid4()),
            "questionnaire_version": "parq7.v1",
            "answers": PARQ_CLEARED,
            "answered_at": iso_now(),
        },
    )
    assert missing.status_code == 422

    ok = await client.post(
        f"{API}/health-screenings",
        headers=auth_client_headers(tokens),
        json={
            "client_id": str(uuid.uuid4()),
            "questionnaire_version": "parq7.v1",
            "answers": PARQ_CLEARED,
            "answered_at": iso_now(),
            "answered_in": "training",
        },
    )
    assert ok.status_code in {200, 201}

    row = await session.execute(
        text(
            "SELECT answered_in FROM health_screenings "
            "WHERE superseded_at IS NULL ORDER BY created_at DESC LIMIT 1"
        )
    )
    assert row.scalar_one() == "training"