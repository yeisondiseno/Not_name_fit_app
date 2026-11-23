"""POST /onboarding/complete (TRD §12.1)."""

from __future__ import annotations

import pytest

from tests.helpers import (
    PARQ_CLEARED,
    PARQ_LIMITED_Q5,
    activity_item,
    adult_birth_year,
    complete_onboarding,
    patch_onboarding,
    post_consent,
    start_and_verify,
    submit_screening,
    walk_onboarding,
)

pytestmark = pytest.mark.usefixtures("v2_onboarding")


async def test_missing_screens_409_with_list(client) -> None:
    tokens = await start_and_verify(client)
    await post_consent(client, tokens)
    response = await complete_onboarding(client, tokens, [1, 3, 5])
    assert response.status_code == 409
    detail = response.json()["detail"]
    assert detail["code"] == "onboarding_incomplete"
    assert "missing" in detail
    assert any(item.startswith("screen_") for item in detail["missing"])


async def test_weekday_count_mismatch_422(client) -> None:
    tokens = await start_and_verify(client)
    await post_consent(client, tokens)
    await patch_onboarding(
        client, tokens, 1, {"birth_year": adult_birth_year(), "sex": "female"}
    )
    await submit_screening(client, tokens, PARQ_CLEARED)
    await patch_onboarding(client, tokens, 3, {"weight_kg": 64.5, "height_cm": 165})
    await patch_onboarding(
        client, tokens, 4, {"goal": "health", "training_experience": "novice"}
    )
    await patch_onboarding(
        client,
        tokens,
        5,
        {
            "days_per_week": 3,
            "session_minutes": 60,
            "equipment": "full_gym",
            "recurring_activities": [activity_item()],
        },
    )
    await patch_onboarding(client, tokens, 6, {"sleep_baseline_hours": 7.5})
    response = await complete_onboarding(client, tokens, [1, 3])
    assert response.status_code == 422
    assert response.json()["detail"]["code"] == "weekdays_count_mismatch"


async def test_limited_without_weekdays_ok(client) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_LIMITED_Q5, weekdays=None)
    state = tokens["onboarding"]
    assert state["account_state"] == "active_limited"
    assert state["onboarding"]["completed_at"] is not None


async def test_complete_is_idempotent(client) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    first = tokens["onboarding"]
    replay = await complete_onboarding(client, tokens, [1, 3, 5])
    assert replay.status_code == 200
    assert replay.json()["account_state"] == first["account_state"]
    assert replay.json()["onboarding"]["completed_at"] == first["onboarding"]["completed_at"]
