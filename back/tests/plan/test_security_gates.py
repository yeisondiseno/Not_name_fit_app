"""BSEC-B-001, BSEC-B-002, BSEC-B-003 — plan safety gates."""

from __future__ import annotations

import pytest

pytestmark = pytest.mark.usefixtures("v2_onboarding")

import uuid
from datetime import UTC, date, datetime, timedelta
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import PlanStatus, TrainingPlan, User, WorkoutLog
from app.modules.plan.snapshot import SNAPSHOT_KEYS, allowlist_inputs_snapshot, snapshot_for_store
from tests.helpers import (
    API,
    PARQ_CLEARED,
    PARQ_LIMITED_Q5,
    bearer,
    current_year,
    iso_now,
    start_and_verify,
    submit_screening,
    walk_onboarding,
)

_PARQ_KEYS = {"answers", "q1", "q2", "q3", "q4", "q5", "q6", "q7", "flagged", "identifier"}


def test_allowlist_drops_parq_and_anthropometrics() -> None:
    stored = allowlist_inputs_snapshot(
        {
            "goal": "health",
            "days_per_week": 3,
            "answers": {"q1": True, "q5": True},
            "q1": True,
            "flagged": ["q5"],
            "identifier": "leak@example.com",
            "weight_kg": 64.5,
            "height_cm": 165,
            "birth_year": 1990,
            "recurring_activities": [
                {
                    "kind": "team_sport",
                    "weekdays": [4],
                    "minutes": 90,
                    "effort": "hard",
                    "id": "abc",
                    "secret": "drop-me",
                }
            ],
        }
    )
    assert SNAPSHOT_KEYS.issuperset(stored.keys())
    assert not _PARQ_KEYS.intersection(stored)
    assert "weight_kg" not in stored
    assert stored["recurring_activities"][0] == {
        "kind": "team_sport",
        "weekdays": [4],
        "minutes": 90,
        "effort": "hard",
        "id": "abc",
    }
    complete = snapshot_for_store(
        {**stored, "effective_screening_status": "cleared", "answers": {"q1": True}},
        date(2026, 10, 26),
    )
    assert SNAPSHOT_KEYS.issuperset(complete.keys())
    assert complete["effective_screening_status"] == "cleared"
    assert complete["starts_on"] == "2026-10-26"
    assert "answers" not in complete


def _headers(tokens: dict[str, Any]) -> dict[str, str]:
    return bearer(tokens["access_token"])


def _strength_plan_payload(*, dirty_snapshot: bool = False) -> tuple[dict[str, Any], str]:
    plan_client_id = str(uuid.uuid4())
    now = iso_now()
    starts = datetime.now(UTC).date()
    starts = starts - timedelta(days=starts.weekday())
    ends = starts + timedelta(days=27)
    snapshot: dict[str, Any] = {
        "goal": "health",
        "training_status": "novice",
        "days_per_week": 3,
        "session_minutes": 60,
        "equipment": "full_gym",
        "training_weekdays": [1, 3, 5],
        "recurring_activities": [],
        "effective_screening_status": "cleared",
        "starts_on": starts.isoformat(),
    }
    if dirty_snapshot:
        snapshot["answers"] = {"q1": True, "q5": True}
        snapshot["q1"] = True
        snapshot["flagged"] = ["q5"]
        snapshot["identifier"] = "leak@example.com"
        snapshot["weight_kg"] = 64.5
    body = {
        "training_plans": [
            {
                "client_id": plan_client_id,
                "version": 2,
                "status": "active",
                "template_version": "plan_templates.v1",
                "generator_version": "1.0.0",
                "inputs_snapshot": snapshot,
                "inputs_hash": "a" * 64,
                "output_hash": "b" * 64,
                "mesocycle_weeks": 4,
                "starts_on": starts.isoformat(),
                "ends_on": ends.isoformat(),
                "updated_at": now,
            }
        ],
        "plan_sessions": [
            {
                "client_id": str(uuid.uuid4()),
                "plan_client_id": plan_client_id,
                "week_index": 1,
                "day_index": 1,
                "weekday": 1,
                "scheduled_on": starts.isoformat(),
                "kind": "strength",
                "name_key": "plan.session.fullBodyA",
                "planned_minutes": 60,
                "exercises": [],
                "updated_at": now,
            }
        ],
    }
    return body, plan_client_id


async def test_limited_token_cannot_insert_strength_plan(client, session: AsyncSession) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_LIMITED_Q5, weekdays=None)
    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    body, plan_client_id = _strength_plan_payload()
    workout_id = str(uuid.uuid4())
    body["workout_logs"] = [
        {
            "client_id": workout_id,
            "date": datetime.now(UTC).date().isoformat(),
            "type": "cardio",
            "duration_min": 30,
            "rpe": 4,
            "source": "free",
            "updated_at": iso_now(),
        }
    ]
    response = await client.post(f"{API}/sync/push", headers=_headers(tokens), json=body)
    assert response.status_code == 200, response.text
    plan = await session.scalar(
        select(TrainingPlan).where(TrainingPlan.client_id == uuid.UUID(plan_client_id))
    )
    assert plan is None
    count = await session.scalar(
        select(func.count()).select_from(TrainingPlan).where(TrainingPlan.user_id == user.id)
    )
    assert count == 0
    workout = await session.scalar(
        select(WorkoutLog).where(WorkoutLog.client_id == uuid.UUID(workout_id))
    )
    assert workout is not None


async def test_cleared_token_still_upserts_plan(client, session: AsyncSession) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    body, plan_client_id = _strength_plan_payload()
    response = await client.post(f"{API}/sync/push", headers=_headers(tokens), json=body)
    assert response.status_code == 200, response.text
    row = await session.scalar(
        select(TrainingPlan).where(TrainingPlan.client_id == uuid.UUID(plan_client_id))
    )
    assert row is not None
    assert row.user_id == user.id
    assert row.status == PlanStatus.active


async def test_onboarding_token_cannot_insert_plan(client, session: AsyncSession) -> None:
    tokens = await start_and_verify(client)
    body, plan_client_id = _strength_plan_payload()
    response = await client.post(f"{API}/sync/push", headers=_headers(tokens), json=body)
    assert response.status_code == 200, response.text
    row = await session.scalar(
        select(TrainingPlan).where(TrainingPlan.client_id == uuid.UUID(plan_client_id))
    )
    assert row is None


async def test_post_complete_limited_screening_revokes_active_plan(
    client, session: AsyncSession
) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    before = await session.scalar(
        select(TrainingPlan).where(
            TrainingPlan.user_id == user.id, TrainingPlan.status == PlanStatus.active
        )
    )
    assert before is not None
    limited = await submit_screening(client, tokens, PARQ_LIMITED_Q5, answered_in="training")
    assert limited.status_code == 201, limited.text
    pulled = await client.get(f"{API}/sync/pull", headers=_headers(tokens))
    assert pulled.status_code == 200
    plans = pulled.json()["training_plans"]
    assert all(item["status"] != "active" for item in plans)
    active = await session.scalar(
        select(TrainingPlan).where(
            TrainingPlan.user_id == user.id, TrainingPlan.status == PlanStatus.active
        )
    )
    assert active is None
    kept = await session.scalar(select(TrainingPlan).where(TrainingPlan.id == before.id))
    assert kept is not None
    assert kept.status == PlanStatus.superseded


async def test_age_block_revokes_active_plan(client, session: AsyncSession) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    assert (
        await session.scalar(
            select(TrainingPlan).where(
                TrainingPlan.user_id == user.id, TrainingPlan.status == PlanStatus.active
            )
        )
        is not None
    )
    blocked = await client.patch(
        f"{API}/profile",
        headers=_headers(tokens),
        json={"birth_year": current_year() - 17},
    )
    assert blocked.status_code == 200, blocked.text
    assert blocked.json()["account_state"] == "blocked"
    pull = await client.get(f"{API}/sync/pull", headers=_headers(tokens))
    assert pull.status_code == 403
    active = await session.scalar(
        select(TrainingPlan).where(
            TrainingPlan.user_id == user.id, TrainingPlan.status == PlanStatus.active
        )
    )
    assert active is None


async def test_push_strips_parq_keys_from_snapshot(client, session: AsyncSession) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    body, plan_client_id = _strength_plan_payload(dirty_snapshot=True)
    response = await client.post(f"{API}/sync/push", headers=_headers(tokens), json=body)
    assert response.status_code == 200, response.text
    row = await session.scalar(
        select(TrainingPlan).where(TrainingPlan.client_id == uuid.UUID(plan_client_id))
    )
    assert row is not None
    snapshot = row.inputs_snapshot
    assert SNAPSHOT_KEYS.issuperset(snapshot.keys())
    assert not _PARQ_KEYS.intersection(snapshot)
    assert snapshot.get("effective_screening_status") == "cleared"
    pulled = await client.get(f"{API}/sync/pull", headers=_headers(tokens))
    match = next(
        item for item in pulled.json()["training_plans"] if item["client_id"] == plan_client_id
    )
    assert not _PARQ_KEYS.intersection(match["inputs_snapshot"])
    exported = await client.get(f"{API}/account/export", headers=_headers(tokens))
    assert exported.status_code == 200
    for item in exported.json()["training_plans"]:
        snap = item.get("inputs_snapshot") or {}
        assert not _PARQ_KEYS.intersection(snap)


async def test_complete_path_snapshot_is_status_only(client, session: AsyncSession) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    row = await session.scalar(select(TrainingPlan).where(TrainingPlan.user_id == user.id))
    assert row is not None
    snapshot = row.inputs_snapshot
    assert SNAPSHOT_KEYS.issuperset(snapshot.keys())
    assert snapshot["effective_screening_status"] == "cleared"
    assert not _PARQ_KEYS.intersection(snapshot)
    assert "weight_kg" not in snapshot
    assert "height_cm" not in snapshot
    assert "birth_year" not in snapshot
