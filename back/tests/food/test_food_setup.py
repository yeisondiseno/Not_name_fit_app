"""Food setup API and T17 gate (Slice 6)."""

from __future__ import annotations

import uuid

import pytest
from sqlalchemy import select

from app.db.models import FoodSetup, UserProfile
from app.modules.nutrition.domain.anchors import compute_anchors
from tests.helpers import (
    API,
    PARQ_CLEARED,
    auth_client_headers,
    iso_now,
    post_consent,
    start_and_verify,
)


@pytest.fixture()
def slice6_flags(monkeypatch: pytest.MonkeyPatch) -> None:
    from app.config import get_settings

    settings = get_settings()
    merged = dict(settings.feature_flags)
    merged["v3_onboarding_minimal"] = True
    merged["v3_food_setup"] = True
    merged["v3_sleep_setup"] = True
    monkeypatch.setattr(settings, "feature_flags", merged)


async def _v3_ready(client, tokens) -> None:
    await post_consent(client, tokens)
    from datetime import UTC, datetime

    today = datetime.now(UTC).date()
    birth = today.replace(year=today.year - 28).isoformat()
    resp = await client.patch(
        f"{API}/onboarding",
        headers=auth_client_headers(tokens),
        json={
            "screen": 1,
            "values": {
                "sex": "female",
                "birth_date": birth,
                "weight": {"value": 68.0, "unit": "kg"},
                "height": {"value": 170.0, "unit": "cm"},
                "unit_system": "metric",
                "device_region": "CO",
            },
            "client_updated_at": iso_now(),
        },
    )
    assert resp.status_code == 200, resp.text
    screening = await client.post(
        f"{API}/health-screenings",
        headers=auth_client_headers(tokens),
        json={
            "client_id": str(uuid.uuid4()),
            "questionnaire_version": "parq7.v1",
            "answers": PARQ_CLEARED,
            "answered_at": iso_now(),
            "answered_in": "food",
        },
    )
    assert screening.status_code in {200, 201}, screening.text


async def test_food_f4_sets_completed_and_envelope(client, slice6_flags, session) -> None:
    tokens = await start_and_verify(client)
    await _v3_ready(client, tokens)
    headers = auth_client_headers(tokens)
    for step, values in [
        (1, {"goal": "health"}),
        (2, {"foods_excluded": ["pork"], "other": False}),
        (3, {"meals_per_day": 3}),
        (4, {"condition_kind": [], "weight_loss_medication": False, "bariatric_surgery": False, "prescribed_diet": False}),
    ]:
        r = await client.patch(
            f"{API}/setup/food",
            headers=headers,
            json={"step": step, "values": values, "client_updated_at": iso_now()},
        )
        assert r.status_code == 200, r.text

    f4 = await client.patch(
        f"{API}/setup/food",
        headers=headers,
        json={
            "step": 5,
            "values": {"E1": "yes", "E2": "no", "E3": "no", "E4": "no"},
            "client_updated_at": iso_now(),
        },
    )
    assert f4.status_code == 200, f4.text
    assert f4.json()["food"]["completed_at"] is not None

    status = await client.get(f"{API}/food-setup/status", headers=headers)
    assert status.status_code == 200, status.text
    flags = status.json()["flags"]
    assert flags["food_setup_completed"] is True
    assert flags["ed_signals"] is True
    assert flags["status"] == "restricted"

    from app.db.models import User

    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    row = await session.scalar(select(FoodSetup).where(FoodSetup.user_id == user.id))
    assert row is not None
    profile = await session.scalar(select(UserProfile).where(UserProfile.user_id == user.id))
    assert profile is not None
    assert profile.food_setup_completed_at is not None
    assert profile.weight_tracking_locked_at is not None


async def test_anchors_hidden_without_food_setup(client, slice6_flags, session) -> None:
    tokens = await start_and_verify(client)
    await _v3_ready(client, tokens)
    from app.db.models import User

    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    profile = await session.scalar(select(UserProfile).where(UserProfile.user_id == user.id))
    assert profile is not None
    result = compute_anchors(
        {"goal": "health", "weight_kg": 68.0, "height_cm": 170},
        "cleared",
        False,
        food_setup_completed=False,
    )
    assert result["anchors"] == []
    assert result["guardrails"].get("anchors_hidden") is True


async def test_sleep_baseline_patch(client, slice6_flags) -> None:
    tokens = await start_and_verify(client)
    await _v3_ready(client, tokens)
    headers = auth_client_headers(tokens)
    resp = await client.patch(
        f"{API}/setup/sleep",
        headers=headers,
        json={
            "step": 0,
            "values": {
                "usual_bedtime": "22:30",
                "usual_wake_time": "06:30",
                "sleep_quality_baseline": 4,
            },
            "client_updated_at": iso_now(),
        },
    )
    assert resp.status_code == 200, resp.text
    body = resp.json()["sleep"]
    assert body["completed_at"] is not None
    # Legacy payload: 8 h in bed − 30 min buffer → 7.5 h target.
    assert body["target_sleep_hours"] == 7.5
    assert body["wake_time"] == "06:30"


async def test_sleep_schedule_is_editable_and_target_floor_is_7(client, slice6_flags) -> None:
    tokens = await start_and_verify(client)
    await _v3_ready(client, tokens)
    headers = auth_client_headers(tokens)

    def patch(values: dict) -> object:
        return client.patch(
            f"{API}/setup/sleep",
            headers=headers,
            json={"step": 0, "values": values, "client_updated_at": iso_now()},
        )

    first = await patch({"usual_wake_time": "06:00", "target_sleep_hours": 7.5})
    assert first.status_code == 200, first.text
    edited = await patch({"usual_wake_time": "05:30", "target_sleep_hours": 8})
    assert edited.status_code == 200, edited.text
    assert edited.json()["sleep"]["wake_time"] == "05:30"
    assert edited.json()["sleep"]["target_sleep_hours"] == 8.0

    too_low = await patch({"usual_wake_time": "06:00", "target_sleep_hours": 6})
    assert too_low.status_code == 422
    bad_time = await patch({"usual_wake_time": "10pm", "target_sleep_hours": 7})
    assert bad_time.status_code == 422

    status = await client.get(f"{API}/setup", headers=headers)
    assert status.json()["sleep"]["wake_time"] == "05:30"