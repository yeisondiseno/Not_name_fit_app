"""Health screening API (TRD §7.4, §12.1)."""

from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import HealthScreening, User
from tests.helpers import (
    API,
    PARQ_CLEARED,
    PARQ_LIMITED_Q5,
    PARQ_OBSTETRIC,
    adult_birth_year,
    bearer,
    iso_now,
    patch_onboarding,
    post_consent,
    start_and_verify,
    submit_screening,
)


async def _after_about_you(client) -> dict[str, object]:
    tokens = await start_and_verify(client)
    await post_consent(client, tokens)
    about = await patch_onboarding(
        client,
        tokens,
        1,
        {
            "sex": "female",
            "birth_date": f"{adult_birth_year()}-06-15",
            "weight": {"value": 68.0, "unit": "kg"},
            "height": {"value": 170.0, "unit": "cm"},
            "unit_system": "metric",
            "device_region": "CO",
        },
    )
    assert about.status_code == 200
    return tokens


async def test_post_before_consent_is_409(client) -> None:
    tokens = await start_and_verify(client)
    response = await submit_screening(client, tokens, PARQ_CLEARED)
    assert response.status_code == 409
    assert response.json()["detail"]["code"] == "consent_required"


async def test_response_has_only_status(client) -> None:
    tokens = await _after_about_you(client)
    response = await submit_screening(client, tokens, PARQ_LIMITED_Q5)
    assert response.status_code == 201
    assert response.json() == {"status": "limited"}


async def test_replay_same_client_id_200(client) -> None:
    tokens = await _after_about_you(client)
    client_id = str(uuid.uuid4())
    first = await submit_screening(client, tokens, PARQ_CLEARED, client_id=client_id)
    assert first.status_code == 201
    replay = await submit_screening(client, tokens, PARQ_CLEARED, client_id=client_id)
    assert replay.status_code == 200
    assert replay.json() == {"status": "cleared"}


async def test_same_id_different_answers_409(client) -> None:
    tokens = await _after_about_you(client)
    client_id = str(uuid.uuid4())
    first = await submit_screening(client, tokens, PARQ_CLEARED, client_id=client_id)
    assert first.status_code == 201
    conflict = await submit_screening(client, tokens, PARQ_LIMITED_Q5, client_id=client_id)
    assert conflict.status_code == 409
    assert conflict.json()["detail"]["code"] == "client_id_conflict"


async def test_redo_supersedes_one_current_row(client, session: AsyncSession) -> None:
    tokens = await _after_about_you(client)
    first = await submit_screening(client, tokens, PARQ_CLEARED)
    assert first.status_code == 201
    second = await submit_screening(client, tokens, PARQ_LIMITED_Q5)
    assert second.status_code == 201
    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    rows = (
        await session.scalars(
            select(HealthScreening).where(HealthScreening.user_id == user.id)
        )
    ).all()
    assert len(rows) == 2
    current = [r for r in rows if r.superseded_at is None]
    assert len(current) == 1
    assert current[0].status.value == "limited"


async def test_get_current_returns_ids_not_answers(client) -> None:
    tokens = await _after_about_you(client)
    await submit_screening(client, tokens, PARQ_LIMITED_Q5)
    response = await client.get(
        f"{API}/health-screenings/current", headers=bearer(tokens["access_token"])
    )
    assert response.status_code == 200
    assert response.headers.get("cache-control") == "no-store"
    body = response.json()
    assert "answers" not in body
    assert body["flagged_questions"] == ["q5"]
    assert body["status"] == "limited"
    assert '"q1":' not in response.text


async def test_clearance_kind_mismatch_422(client) -> None:
    tokens = await _after_about_you(client)
    await submit_screening(client, tokens, PARQ_OBSTETRIC)
    response = await client.post(
        f"{API}/health-screenings/current/clearance",
        headers=bearer(tokens["access_token"]),
        json={"kind": "general", "wording_version": "clearance.v1"},
    )
    assert response.status_code == 422
    assert response.json()["detail"]["code"] == "clearance_kind_mismatch"


async def test_clearance_on_cleared_409(client) -> None:
    tokens = await _after_about_you(client)
    await submit_screening(client, tokens, PARQ_CLEARED)
    response = await client.post(
        f"{API}/health-screenings/current/clearance",
        headers=bearer(tokens["access_token"]),
        json={"kind": "general", "wording_version": "clearance.v1"},
    )
    assert response.status_code == 409
    assert response.json()["detail"]["code"] == "not_limited"


async def test_effective_status_cleared_after_clearance(client) -> None:
    tokens = await _after_about_you(client)
    await submit_screening(client, tokens, PARQ_LIMITED_Q5)
    response = await client.post(
        f"{API}/health-screenings/current/clearance",
        headers=bearer(tokens["access_token"]),
        json={"kind": "general", "wording_version": "clearance.v1"},
    )
    assert response.status_code == 200
    assert response.json() == {"status": "limited", "effective_status": "cleared"}
    current = await client.get(
        f"{API}/health-screenings/current", headers=bearer(tokens["access_token"])
    )
    assert current.json()["effective_status"] == "cleared"


async def test_unknown_questionnaire_version_422(client) -> None:
    tokens = await _after_about_you(client)
    response = await client.post(
        f"{API}/health-screenings",
        headers=bearer(tokens["access_token"]),
        json={
            "client_id": str(uuid.uuid4()),
            "questionnaire_version": "nope.v0",
            "answers": PARQ_CLEARED,
            "answered_at": iso_now(),
        },
    )
    assert response.status_code == 422
    dumped = response.text
    assert "nope.v0" not in dumped
