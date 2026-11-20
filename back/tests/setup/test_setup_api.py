"""Training setup API (TRD §7.14, Slice 2)."""

from __future__ import annotations

import uuid
from datetime import UTC, datetime

import pytest

from tests.helpers import (
    API,
    PARQ_CLEARED,
    auth_client_headers,
    iso_now,
    post_consent,
    start_and_verify,
)

_HOME_INVENTORY = {
    "schema": "equipment_inventory.v1",
    "bodyweight": True,
    "bands": ["medium"],
    "dumbbells": {"weights": [{"v": 10.0, "u": "kg"}, {"v": 15.0, "u": "kg"}], "pairs": True},
    "kettlebells": None,
    "barbell": None,
    "bench": False,
    "pull_up_bar": True,
    "chair_or_step": True,
    "sturdy_table": False,
}


@pytest.fixture()
def slice2_flags(monkeypatch: pytest.MonkeyPatch) -> None:
    from app.config import get_settings

    settings = get_settings()
    merged = dict(settings.feature_flags)
    merged["v3_onboarding_minimal"] = True
    merged["v3_training_setup"] = True
    monkeypatch.setattr(settings, "feature_flags", merged)


def _adult_birth_date() -> str:
    today = datetime.now(UTC).date()
    return today.replace(year=today.year - 28).isoformat()


async def _v3_onboarded(client, tokens) -> None:
    await post_consent(client, tokens)
    response = await client.patch(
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
                "device_region": "CO",
            },
            "client_updated_at": iso_now(),
        },
    )
    assert response.status_code == 200, response.text


async def _walk_training_setup(client, tokens) -> None:
    screening = await client.post(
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
    assert screening.status_code in {200, 201}, screening.text

    headers = auth_client_headers(tokens)
    steps = [
        (1, {"goal": "recomposition"}),
        (2, {"training_experience": "intermediate"}),
        (3, {"days_per_week": 3, "session_minutes": 60}),
        (4, {"has_pain": False}),
        (5, {"done": True}),
        (6, {"training_place": "home"}),
    ]
    for step, values in steps:
        resp = await client.patch(
            f"{API}/setup/training",
            headers=headers,
            json={"step": step, "values": values, "client_updated_at": iso_now()},
        )
        assert resp.status_code == 200, resp.text

    inv = await client.put(
        f"{API}/equipment-inventory",
        headers=headers,
        json={
            "client_id": str(uuid.uuid4()),
            "base_revision": 0,
            "place": "home",
            "items": _HOME_INVENTORY,
        },
    )
    assert inv.status_code == 200, inv.text
    await client.patch(
        f"{API}/setup/training",
        headers=headers,
        json={"step": 7, "values": {"done": True}, "client_updated_at": iso_now()},
    )


async def test_strength_sync_requires_setup(client, slice2_flags) -> None:
    tokens = await start_and_verify(client)
    await _v3_onboarded(client, tokens)
    push = await client.post(
        f"{API}/sync/push",
        headers=auth_client_headers(tokens),
        json={
            "workout_logs": [
                {
                    "client_id": str(uuid.uuid4()),
                    "date": datetime.now(UTC).date().isoformat(),
                    "type": "strength",
                    "duration_minutes": 30,
                    "rpe": 5,
                    "updated_at": iso_now(),
                    "source": "free",
                }
            ]
        },
    )
    assert push.status_code == 409
    assert push.json()["detail"]["code"] == "setup_required"


async def test_training_complete_idempotent(client, slice2_flags) -> None:
    tokens = await start_and_verify(client)
    await _v3_onboarded(client, tokens)
    await _walk_training_setup(client, tokens)

    headers = auth_client_headers(tokens)
    body = {
        "training_weekdays": [1, 3, 5],
        "client_completed_at": iso_now(),
        "plan_client_id": str(uuid.uuid4()),
    }
    first = await client.post(
        f"{API}/setup/training/complete",
        headers=headers,
        json=body,
    )
    assert first.status_code == 200, first.text
    payload = first.json()
    assert payload.get("plan_id") is not None
    completed_at = payload["training"]["completed_at"]

    second = await client.post(f"{API}/setup/training/complete", headers=headers, json=body)
    assert second.status_code == 200, second.text
    assert second.json()["training"]["completed_at"] == completed_at


async def test_days_above_four_rejected(client, slice2_flags) -> None:
    tokens = await start_and_verify(client)
    await _v3_onboarded(client, tokens)
    headers = auth_client_headers(tokens)
    await client.post(
        f"{API}/health-screenings",
        headers=headers,
        json={
            "client_id": str(uuid.uuid4()),
            "questionnaire_version": "parq7.v1",
            "answers": PARQ_CLEARED,
            "answered_at": iso_now(),
            "answered_in": "training",
        },
    )
    await client.patch(
        f"{API}/setup/training",
        headers=headers,
        json={"step": 1, "values": {"goal": "health"}, "client_updated_at": iso_now()},
    )
    await client.patch(
        f"{API}/setup/training",
        headers=headers,
        json={"step": 2, "values": {"training_experience": "novice"}, "client_updated_at": iso_now()},
    )
    resp = await client.patch(
        f"{API}/setup/training",
        headers=auth_client_headers(tokens),
        json={
            "step": 3,
            "values": {"days_per_week": 5, "session_minutes": 60},
            "client_updated_at": iso_now(),
        },
    )
    assert resp.status_code == 422
    assert resp.json()["detail"]["code"] == "days_not_offered"


async def test_screening_step_two_without_check(client, slice2_flags) -> None:
    tokens = await start_and_verify(client)
    await _v3_onboarded(client, tokens)
    headers = auth_client_headers(tokens)
    await client.patch(
        f"{API}/setup/training",
        headers=headers,
        json={"step": 1, "values": {"goal": "health"}, "client_updated_at": iso_now()},
    )
    resp = await client.patch(
        f"{API}/setup/training",
        headers=headers,
        json={
            "step": 2,
            "values": {"training_experience": "novice"},
            "client_updated_at": iso_now(),
        },
    )
    assert resp.status_code == 409
    assert resp.json()["detail"]["code"] == "step_out_of_order"