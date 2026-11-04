"""PATCH /onboarding: order, ranges, age gate, screen 5, short variant (TRD §12.1)."""

from __future__ import annotations

import json
from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.db.models import RecurringActivity, User, UserProfile
from tests.helpers import (
    API,
    PARQ_CLEARED,
    activity_item,
    adult_birth_year,
    bearer,
    current_year,
    patch_onboarding,
    post_consent,
    start_and_verify,
    submit_screening,
)


async def _ready_for_screens(client, through_screening: bool = True) -> dict[str, object]:
    tokens = await start_and_verify(client)
    consent = await post_consent(client, tokens)
    assert consent.status_code == 200, consent.text
    if through_screening:
        about = await patch_onboarding(
            client, tokens, 1, {"birth_year": adult_birth_year(), "sex": "female"}
        )
        assert about.status_code == 200, about.text
        screening = await submit_screening(client, tokens, PARQ_CLEARED)
        assert screening.status_code in {200, 201}, screening.text
    return tokens


async def test_step_out_of_order_is_409(client) -> None:
    tokens = await _ready_for_screens(client, through_screening=False)
    response = await patch_onboarding(
        client, tokens, 3, {"weight_kg": 64.5, "height_cm": 165}
    )
    assert response.status_code == 409
    assert response.json()["detail"]["code"] == "step_out_of_order"


async def test_max_step_never_decreases(client) -> None:
    tokens = await _ready_for_screens(client)
    first = await patch_onboarding(
        client, tokens, 3, {"weight_kg": 64.5, "height_cm": 165}
    )
    assert first.status_code == 200
    step_after_body = first.json()["onboarding"]["step"]
    assert step_after_body >= 4
    later = await patch_onboarding(
        client, tokens, 4, {"goal": "health", "training_experience": "novice"}
    )
    assert later.status_code == 200
    high = later.json()["onboarding"]["step"]
    assert high > step_after_body
    again = await patch_onboarding(
        client, tokens, 3, {"weight_kg": 70.0, "height_cm": 170}
    )
    assert again.status_code == 200
    assert again.json()["onboarding"]["step"] == high


async def test_out_of_range_returns_field_names_without_values(client) -> None:
    tokens = await _ready_for_screens(client)
    response = await patch_onboarding(
        client, tokens, 3, {"weight_kg": 10.0, "height_cm": 165}
    )
    assert response.status_code == 422
    detail = response.json()["detail"]
    assert detail["code"] == "validation_error"
    assert "weight_kg" in detail["fields"]
    dumped = json.dumps(response.json())
    assert "10.0" not in dumped
    assert "10" not in detail.get("fields", [])


async def test_birth_year_18_eligible_17_blocks_and_nulls_fields(
    client, session: AsyncSession
) -> None:
    year = current_year()
    tokens = await start_and_verify(client)
    await post_consent(client, tokens)
    eligible = await patch_onboarding(
        client, tokens, 1, {"birth_year": year - 18, "sex": "male"}
    )
    assert eligible.status_code == 200
    assert eligible.json()["account_state"] == "onboarding"
    assert eligible.json()["profile"]["birth_year"] == year - 18

    blocked_tokens = await start_and_verify(client)
    await post_consent(client, blocked_tokens)
    blocked = await patch_onboarding(
        client, blocked_tokens, 1, {"birth_year": year - 17, "sex": "female"}
    )
    assert blocked.status_code == 200
    body = blocked.json()
    assert body["account_state"] == "blocked"
    assert body["profile"]["birth_year"] is None
    user = await session.scalar(
        select(User).where(User.identifier == blocked_tokens["identifier"])
    )
    assert user is not None
    profile = await session.get(UserProfile, user.id)
    assert profile is not None
    assert profile.blocked_at is not None
    assert profile.birth_year is None
    assert profile.age_confirmed_at is None


async def test_screen_5_replaces_activities_and_clears_weekdays_on_days_change(
    client, session: AsyncSession
) -> None:
    tokens = await _ready_for_screens(client)
    await patch_onboarding(
        client, tokens, 3, {"weight_kg": 64.5, "height_cm": 165}
    )
    await patch_onboarding(
        client, tokens, 4, {"goal": "health", "training_experience": "novice"}
    )
    first = activity_item(kind="team_sport")
    second = activity_item(kind="running", weekdays=[1, 3])
    week = await patch_onboarding(
        client,
        tokens,
        5,
        {
            "days_per_week": 3,
            "session_minutes": 60,
            "equipment": "full_gym",
            "recurring_activities": [first, second],
        },
    )
    assert week.status_code == 200, week.text
    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    profile = await session.get(UserProfile, user.id)
    assert profile is not None
    profile.training_weekdays = [1, 3, 5]
    await session.flush()

    replacement = activity_item(kind="crossfit", weekdays=[5])
    changed = await patch_onboarding(
        client,
        tokens,
        5,
        {
            "days_per_week": 4,
            "session_minutes": 45,
            "equipment": "home_dumbbells",
            "recurring_activities": [replacement],
        },
    )
    assert changed.status_code == 200, changed.text
    await session.refresh(profile)
    assert profile.training_weekdays is None
    assert profile.training_days_per_week == 4
    rows = (
        await session.scalars(
            select(RecurringActivity).where(RecurringActivity.user_id == user.id)
        )
    ).all()
    active = [r for r in rows if r.deleted_at is None]
    assert len(active) == 1
    assert active[0].kind.value == "crossfit"
    deleted_kinds = {r.kind.value for r in rows if r.deleted_at is not None}
    assert "team_sport" in deleted_kinds
    assert "running" in deleted_kinds


async def test_short_variant_rejects_screens_3_and_6(client, monkeypatch) -> None:
    settings = get_settings()
    monkeypatch.setattr(settings, "feature_flags", {"onboarding_body_sleep": False})
    tokens = await start_and_verify(client)
    consent = await post_consent(client, tokens)
    assert consent.status_code == 200
    assert consent.json()["onboarding"]["variant"] == "short"
    about = await patch_onboarding(
        client, tokens, 1, {"birth_year": adult_birth_year(), "sex": "female"}
    )
    assert about.status_code == 200
    screening = await submit_screening(client, tokens, PARQ_CLEARED)
    assert screening.status_code in {200, 201}
    body = await patch_onboarding(
        client, tokens, 3, {"weight_kg": 64.5, "height_cm": 165}
    )
    assert body.status_code == 422
    assert body.json()["detail"]["code"] == "screen_not_enabled"
    sleep = await patch_onboarding(client, tokens, 6, {"sleep_baseline_hours": 7.5})
    assert sleep.status_code == 422
    assert sleep.json()["detail"]["code"] == "screen_not_enabled"


async def test_unknown_field_is_422(client) -> None:
    tokens = await _ready_for_screens(client)
    response = await client.patch(
        f"{API}/onboarding",
        headers=bearer(tokens["access_token"]),
        json={
            "screen": 3,
            "values": {"weight_kg": 64.5, "height_cm": 165, "mystery": True},
            "client_updated_at": datetime.now(UTC).isoformat(),
        },
    )
    assert response.status_code == 422
    detail = response.json()["detail"]
    assert detail["code"] == "validation_error"
    assert "mystery" in json.dumps(detail)
    assert True not in (detail.get("fields") or [])
