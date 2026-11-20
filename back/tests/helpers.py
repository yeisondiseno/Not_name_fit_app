"""Shared HTTP helpers for Slice A API tests."""

from __future__ import annotations

import uuid
from datetime import UTC, datetime
from typing import Any

from httpx import AsyncClient, Response

API = "/api/v1"

PARQ_CLEARED: dict[str, bool] = {f"q{i}": False for i in range(1, 8)}
PARQ_LIMITED_Q5: dict[str, bool] = {**PARQ_CLEARED, "q5": True}
PARQ_OBSTETRIC: dict[str, bool] = {**PARQ_CLEARED, "q6": True}

HOME_TRAINING_INVENTORY: dict[str, Any] = {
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


def unique_email() -> str:
    return f"user-{uuid.uuid4().hex}@example.com"


def bearer(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def iso_now() -> str:
    return datetime.now(UTC).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def current_year() -> int:
    return datetime.now(UTC).year


def adult_birth_year() -> int:
    return current_year() - 30


def adult_birth_date() -> str:
    today = datetime.now(UTC).date()
    return today.replace(year=today.year - 28).isoformat()


def v3_about_you_values() -> dict[str, Any]:
    return {
        "sex": "female",
        "birth_date": adult_birth_date(),
        "weight": {"value": 68.0, "unit": "kg"},
        "height": {"value": 170.0, "unit": "cm"},
        "unit_system": "metric",
        "device_region": "CO",
    }


def activity_item(
    *,
    kind: str = "team_sport",
    weekdays: list[int] | None = None,
    minutes: int = 90,
    effort: str = "hard",
    client_id: str | None = None,
) -> dict[str, Any]:
    return {
        "client_id": client_id or str(uuid.uuid4()),
        "kind": kind,
        "weekdays": weekdays or [4],
        "minutes": minutes,
        "effort": effort,
    }


async def start(client: AsyncClient, identifier: str) -> Response:
    return await client.post(f"{API}/auth/start", json={"identifier": identifier})


async def verify(
    client: AsyncClient,
    identifier: str,
    code: str = "123456",
    extra: dict[str, Any] | None = None,
) -> Response:
    body: dict[str, Any] = {"identifier": identifier, "code": code}
    if extra:
        body.update(extra)
    return await client.post(f"{API}/auth/verify", json=body)


async def start_and_verify(client: AsyncClient, identifier: str | None = None) -> dict[str, Any]:
    email = identifier or unique_email()
    started = await start(client, email)
    assert started.status_code == 202, started.text
    payload = started.json()
    code = payload.get("dev_code", "123456")
    verified = await verify(client, email, code)
    assert verified.status_code == 200, verified.text
    data = verified.json()
    data["identifier"] = email
    return data


def auth_client_headers(tokens: dict[str, Any]) -> dict[str, str]:
    return bearer(tokens["access_token"])


async def post_consent(
    client: AsyncClient,
    tokens: dict[str, Any],
    *,
    age_confirmed: bool = True,
    policy_version: str = "2026-10",
    policy_locale: str = "es",
) -> Response:
    return await client.post(
        f"{API}/onboarding/consent",
        headers=auth_client_headers(tokens),
        json={
            "client_id": str(uuid.uuid4()),
            "policy_version": policy_version,
            "policy_locale": policy_locale,
            "age_confirmed": age_confirmed,
        },
    )


async def patch_onboarding(
    client: AsyncClient,
    tokens: dict[str, Any],
    screen: int,
    values: dict[str, Any],
) -> Response:
    return await client.patch(
        f"{API}/onboarding",
        headers=auth_client_headers(tokens),
        json={"screen": screen, "values": values, "client_updated_at": iso_now()},
    )


async def submit_screening(
    client: AsyncClient,
    tokens: dict[str, Any],
    answers: dict[str, bool],
    *,
    client_id: str | None = None,
    answered_in: str | None = None,
) -> Response:
    body: dict[str, Any] = {
        "client_id": client_id or str(uuid.uuid4()),
        "questionnaire_version": "parq7.v1",
        "answers": answers,
        "answered_at": iso_now(),
    }
    if answered_in is not None:
        body["answered_in"] = answered_in
    return await client.post(
        f"{API}/health-screenings",
        headers=auth_client_headers(tokens),
        json=body,
    )


async def walk_v3_training_setup(
    client: AsyncClient,
    tokens: dict[str, Any],
    *,
    days_per_week: int = 3,
    session_minutes: int = 60,
) -> None:
    """Training setup steps 1–7 and home inventory (v3 slice 2)."""
    headers = auth_client_headers(tokens)
    steps = [
        (1, {"goal": "recomposition"}),
        (2, {"training_experience": "intermediate"}),
        (3, {"days_per_week": days_per_week, "session_minutes": session_minutes}),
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
            "items": HOME_TRAINING_INVENTORY,
        },
    )
    assert inv.status_code == 200, inv.text
    done = await client.patch(
        f"{API}/setup/training",
        headers=headers,
        json={"step": 7, "values": {"done": True}, "client_updated_at": iso_now()},
    )
    assert done.status_code == 200, done.text


async def complete_v3_training_setup(
    client: AsyncClient,
    tokens: dict[str, Any],
    weekdays: list[int],
) -> Response:
    headers = auth_client_headers(tokens)
    return await client.post(
        f"{API}/setup/training/complete",
        headers=headers,
        json={
            "training_weekdays": weekdays,
            "client_completed_at": iso_now(),
            "plan_client_id": str(uuid.uuid4()),
        },
    )


async def complete_onboarding(
    client: AsyncClient,
    tokens: dict[str, Any],
    weekdays: list[int] | None = None,
) -> Response:
    body: dict[str, Any] = {"client_completed_at": iso_now()}
    if weekdays is not None:
        body["training_weekdays"] = weekdays
    return await client.post(
        f"{API}/onboarding/complete",
        headers=auth_client_headers(tokens),
        json=body,
    )


async def walk_onboarding(
    client: AsyncClient,
    *,
    answers: dict[str, bool] | None = None,
    weekdays: list[int] | None = None,
    identifier: str | None = None,
    activities: list[dict[str, Any]] | None = None,
    days_per_week: int = 3,
) -> dict[str, Any]:
    """Consent → about-you (v3 or v2) → screening → optional v2 screens → complete."""
    from app.config import get_settings
    from app.modules.config.flags import get_flags

    tokens = await start_and_verify(client, identifier)
    consent = await post_consent(client, tokens)
    assert consent.status_code == 200, consent.text

    v3 = get_flags(get_settings()).get("v3_onboarding_minimal", True)
    about_values = v3_about_you_values() if v3 else {"birth_year": adult_birth_year(), "sex": "female"}
    about = await patch_onboarding(client, tokens, 1, about_values)
    assert about.status_code == 200, about.text
    about_body = about.json()

    if about_body.get("onboarding", {}).get("completed_at"):
        screening = await submit_screening(
            client,
            tokens,
            answers or PARQ_CLEARED,
            answered_in="training",
        )
        assert screening.status_code in {200, 201}, screening.text
        screening_body = screening.json()
        tokens["onboarding"] = about_body
        tokens["screening"] = screening_body
        v3_training = get_flags(get_settings()).get("v3_training_setup", True)
        screening_status = screening_body.get("status")
        if v3_training and screening_status == "cleared":
            await walk_v3_training_setup(client, tokens, days_per_week=days_per_week)
            complete_days = weekdays
            if complete_days is None:
                complete_days = [1, 3, 5][:days_per_week]
            finished = await complete_v3_training_setup(client, tokens, complete_days)
            assert finished.status_code == 200, finished.text
            tokens["training_complete"] = finished.json()
        return tokens

    screening = await submit_screening(client, tokens, answers or PARQ_CLEARED)
    assert screening.status_code in {200, 201}, screening.text
    body = await patch_onboarding(client, tokens, 3, {"weight_kg": 64.5, "height_cm": 165})
    assert body.status_code == 200, body.text
    goal = await patch_onboarding(
        client,
        tokens,
        4,
        {"goal": "recomposition", "training_experience": "intermediate"},
    )
    assert goal.status_code == 200, goal.text
    week = await patch_onboarding(
        client,
        tokens,
        5,
        {
            "days_per_week": days_per_week,
            "session_minutes": 60,
            "equipment": "full_gym",
            "recurring_activities": activities
            if activities is not None
            else [activity_item()],
        },
    )
    assert week.status_code == 200, week.text
    sleep = await patch_onboarding(client, tokens, 6, {"sleep_baseline_hours": 7.5})
    assert sleep.status_code == 200, sleep.text
    screening_status = screening.json()["status"]
    complete_days = weekdays
    if complete_days is None and screening_status != "limited":
        complete_days = [1, 3, 5][:days_per_week]
    done = await complete_onboarding(client, tokens, complete_days)
    assert done.status_code == 200, done.text
    tokens["onboarding"] = done.json()
    return tokens