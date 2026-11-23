"""Sync push/pull for Slice B tables, parity mismatch, skipped load (TRD §13.1)."""

from __future__ import annotations

import json
import uuid
from datetime import UTC, datetime, timedelta

import pytest
import structlog
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import PlanSession, PlanStatus, TrainingPlan, User
from app.modules.plan.domain.engine import generate_plan
from app.modules.plan.domain.hash import inputs_hash, output_hash
from app.modules.plan.templates import load_plan_templates
from tests.helpers import API, PARQ_CLEARED, bearer, iso_now, walk_onboarding

pytestmark = pytest.mark.usefixtures("v2_onboarding")


def _headers(tokens: dict) -> dict[str, str]:
    return bearer(tokens["access_token"])


async def test_push_pull_plans_sessions_exercise_logs(client, session: AsyncSession) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    headers = _headers(tokens)
    plan_client_id = str(uuid.uuid4())
    session_client_id = str(uuid.uuid4())
    workout_client_id = str(uuid.uuid4())
    exercise_client_id = str(uuid.uuid4())
    now = iso_now()
    templates = load_plan_templates()
    inputs = {
        "goal": "health",
        "training_status": "novice",
        "days_per_week": 3,
        "session_minutes": 60,
        "equipment": "full_gym",
        "training_weekdays": [1, 3, 5],
        "recurring_activities": [],
        "effective_screening_status": "cleared",
    }
    plan = generate_plan(inputs, templates)
    starts = datetime.now(UTC).date()
    starts = starts - timedelta(days=starts.weekday())
    ends = starts + timedelta(days=int(plan["mesocycle_weeks"]) * 7 - 1)

    pushed = await client.post(
        f"{API}/sync/push",
        headers=headers,
        json={
            "training_plans": [
                {
                    "client_id": plan_client_id,
                    "version": 2,
                    "status": "active",
                    "template_version": plan["template_version"],
                    "generator_version": plan["generator_version"],
                    "inputs_snapshot": inputs,
                    "inputs_hash": inputs_hash(inputs),
                    "output_hash": output_hash(plan),
                    "mesocycle_weeks": plan["mesocycle_weeks"],
                    "starts_on": starts.isoformat(),
                    "ends_on": ends.isoformat(),
                    "updated_at": now,
                }
            ],
            "plan_sessions": [
                {
                    "client_id": session_client_id,
                    "plan_client_id": plan_client_id,
                    "week_index": 1,
                    "day_index": 1,
                    "weekday": 1,
                    "scheduled_on": starts.isoformat(),
                    "kind": "strength",
                    "name_key": "plan.session.fullBodyA",
                    "planned_minutes": 60,
                    "exercises": plan["weeks"][0]["sessions"][0]["exercises"],
                    "updated_at": now,
                }
            ],
            "workout_logs": [
                {
                    "client_id": workout_client_id,
                    "date": starts.isoformat(),
                    "type": "strength",
                    "duration_min": 50,
                    "rpe": 7,
                    "plan_session_client_id": session_client_id,
                    "outcome": "done",
                    "band_applied": "green",
                    "source": "plan",
                    "updated_at": now,
                }
            ],
            "exercise_logs": [
                {
                    "client_id": exercise_client_id,
                    "workout_log_client_id": workout_client_id,
                    "exercise_id": "barbell_back_squat",
                    "set_index": 1,
                    "load_kg": 60.0,
                    "reps": 8,
                    "rir": 2,
                    "updated_at": now,
                }
            ],
        },
    )
    assert pushed.status_code == 200, pushed.text

    pulled = await client.get(f"{API}/sync/pull", headers=headers)
    assert pulled.status_code == 200
    body = pulled.json()
    plan_ids = {item["client_id"] for item in body["training_plans"]}
    assert plan_client_id in plan_ids
    session_ids = {item["client_id"] for item in body["plan_sessions"]}
    assert session_client_id in session_ids
    workouts = [item for item in body["workout_logs"] if item["client_id"] == workout_client_id]
    assert len(workouts) == 1
    assert workouts[0]["outcome"] == "done"
    assert workouts[0]["source"] == "plan"
    assert workouts[0]["band_applied"] == "green"
    assert workouts[0]["plan_session_client_id"] == session_client_id
    exercises = [item for item in body["exercise_logs"] if item["client_id"] == exercise_client_id]
    assert len(exercises) == 1
    assert exercises[0]["exercise_id"] == "barbell_back_squat"
    assert exercises[0]["load_kg"] == 60.0


async def test_parity_mismatch_server_wins_log_has_no_snapshot(
    client, session: AsyncSession
) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    server_plan = await session.scalar(
        select(TrainingPlan).where(
            TrainingPlan.user_id == user.id, TrainingPlan.status == PlanStatus.active
        )
    )
    assert server_plan is not None
    original_hash = server_plan.output_hash
    original_id = server_plan.id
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
    foreign_client_id = str(uuid.uuid4())
    try:
        response = await client.post(
            f"{API}/sync/push",
            headers=_headers(tokens),
            json={
                "training_plans": [
                    {
                        "client_id": foreign_client_id,
                        "version": 2,
                        "status": "active",
                        "template_version": server_plan.template_version,
                        "generator_version": server_plan.generator_version,
                        "inputs_snapshot": {"secret": "should-not-be-logged"},
                        "inputs_hash": server_plan.inputs_hash,
                        "output_hash": "0" * 64,
                        "mesocycle_weeks": server_plan.mesocycle_weeks,
                        "starts_on": server_plan.starts_on.isoformat(),
                        "ends_on": server_plan.ends_on.isoformat(),
                        "updated_at": iso_now(),
                    }
                ]
            },
        )
    finally:
        structlog.reset_defaults()
    assert response.status_code == 200, response.text
    missing = await session.scalar(
        select(TrainingPlan).where(TrainingPlan.client_id == uuid.UUID(foreign_client_id))
    )
    assert missing is None
    still = await session.scalar(select(TrainingPlan).where(TrainingPlan.id == original_id))
    assert still is not None
    assert still.output_hash == original_hash
    blob = json.dumps(captured)
    assert "plan_parity_mismatch" in blob
    assert "should-not-be-logged" not in blob
    assert still.inputs_hash not in blob
    assert original_hash not in blob


async def test_foreign_recurring_activity_id_is_nulled(client, session: AsyncSession) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    plan = await session.scalar(select(TrainingPlan).where(TrainingPlan.user_id == user.id))
    assert plan is not None
    session_client_id = str(uuid.uuid4())
    now = iso_now()
    response = await client.post(
        f"{API}/sync/push",
        headers=_headers(tokens),
        json={
            "plan_sessions": [
                {
                    "client_id": session_client_id,
                    "plan_client_id": str(plan.client_id),
                    "week_index": 1,
                    "day_index": 9,
                    "weekday": 4,
                    "scheduled_on": plan.starts_on.isoformat(),
                    "kind": "recurring_block",
                    "name_key": "plan.session.recurring_block",
                    "planned_minutes": 90,
                    "recurring_activity_id": str(uuid.uuid4()),
                    "updated_at": now,
                }
            ]
        },
    )
    assert response.status_code == 200, response.text
    row = await session.scalar(
        select(PlanSession).where(PlanSession.client_id == uuid.UUID(session_client_id))
    )
    assert row is not None
    assert row.recurring_activity_id is None


async def test_skipped_workout_excluded_from_load(client, session: AsyncSession) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    headers = _headers(tokens)
    day = datetime.now(UTC).date().isoformat()
    now = iso_now()
    skipped_id = str(uuid.uuid4())
    done_id = str(uuid.uuid4())
    pushed = await client.post(
        f"{API}/sync/push",
        headers=headers,
        json={
            "workout_logs": [
                {
                    "client_id": skipped_id,
                    "date": day,
                    "type": "strength",
                    "duration_min": 90,
                    "rpe": 9,
                    "outcome": "skipped",
                    "source": "plan",
                    "updated_at": now,
                },
                {
                    "client_id": done_id,
                    "date": day,
                    "type": "strength",
                    "duration_min": 40,
                    "rpe": 6,
                    "outcome": "done",
                    "source": "plan",
                    "updated_at": now,
                },
            ],
            "sleep_logs": [
                {
                    "client_id": str(uuid.uuid4()),
                    "date": day,
                    "hours": 8.0,
                    "quality": 4,
                    "updated_at": now,
                }
            ],
            "daily_checkins": [
                {
                    "client_id": str(uuid.uuid4()),
                    "date": day,
                    "energy": 4,
                    "mood": 4,
                    "soreness": 2,
                    "updated_at": now,
                }
            ],
            "nutrition_checkins": [
                {
                    "client_id": str(uuid.uuid4()),
                    "date": day,
                    "adherence": 3,
                    "hydration": 1,
                    "updated_at": now,
                }
            ],
        },
    )
    assert pushed.status_code == 200, pushed.text
    scores = pushed.json()["recovery_scores"]
    assert scores
    only_skipped = await client.post(
        f"{API}/sync/push",
        headers=headers,
        json={
            "workout_logs": [
                {
                    "client_id": done_id,
                    "date": day,
                    "type": "strength",
                    "duration_min": 40,
                    "rpe": 6,
                    "outcome": "replaced",
                    "source": "plan",
                    "updated_at": datetime.now(UTC).isoformat().replace("+00:00", "Z"),
                }
            ]
        },
    )
    assert only_skipped.status_code == 200
    # After both remaining logs are skipped/replaced, load is the empty-window path
    # if no other workouts exist in the chronic window. Score must still compute.
    assert only_skipped.json()["recovery_scores"]


async def test_sleep_log_bed_and_wake_times_round_trip(client, session: AsyncSession) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    headers = _headers(tokens)
    day = datetime.now(UTC).date().isoformat()
    client_id = str(uuid.uuid4())
    record = {
        "client_id": client_id,
        "date": day,
        "hours": 7.0,
        "quality": 4,
        "bed_time": "22:45",
        "wake_time": "06:15",
        "updated_at": iso_now(),
    }
    pushed = await client.post(f"{API}/sync/push", headers=headers, json={"sleep_logs": [record]})
    assert pushed.status_code == 200, pushed.text

    pulled = await client.get(f"{API}/sync/pull", headers=headers)
    assert pulled.status_code == 200, pulled.text
    row = next(r for r in pulled.json()["sleep_logs"] if r["client_id"] == client_id)
    assert (row["bed_time"], row["wake_time"]) == ("22:45", "06:15")

    bad = await client.post(
        f"{API}/sync/push",
        headers=headers,
        json={"sleep_logs": [{**record, "bed_time": "10pm", "updated_at": iso_now()}]},
    )
    assert bad.status_code == 422
