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
) -> Response:
    return await client.post(
        f"{API}/health-screenings",
        headers=auth_client_headers(tokens),
        json={
            "client_id": client_id or str(uuid.uuid4()),
            "questionnaire_version": "parq7.v1",
            "answers": answers,
            "answered_at": iso_now(),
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
    """Consent → about-you → screening → remaining screens → complete."""
    tokens = await start_and_verify(client, identifier)
    consent = await post_consent(client, tokens)
    assert consent.status_code == 200, consent.text
    about = await patch_onboarding(
        client,
        tokens,
        1,
        {
            "sex": "female",
            "birth_date": adult_birth_date(),
            "weight": {"value": 68.0, "unit": "kg"},
            "height": {"value": 170.0, "unit": "cm"},
            "unit_system": "metric",
            "device_region": "CO",
        },
    )
    assert about.status_code == 200, about.text
    about_body = about.json()
    if about_body.get("onboarding", {}).get("completed_at"):
        tokens["onboarding"] = about_body
        return tokens
    screening = await submit_screening(client, tokens, answers or PARQ_CLEARED)
    assert screening.status_code in {200, 201}, screening.text
    body = await patch_onboarding(
        client, tokens, 3, {"weight_kg": 64.5, "height_cm": 165}
    )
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
    sleep = await patch_onboarding(
        client, tokens, 6, {"sleep_baseline_hours": 7.5}
    )
    assert sleep.status_code == 200, sleep.text
    screening_status = screening.json()["status"]
    complete_days = weekdays
    if complete_days is None and screening_status != "limited":
        complete_days = [1, 3, 5][:days_per_week]
    done = await complete_onboarding(client, tokens, complete_days)
    assert done.status_code == 200, done.text
    tokens["onboarding"] = done.json()
    return tokens
