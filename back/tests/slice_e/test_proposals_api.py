"""Slice E — proposal request/list/decision."""

from __future__ import annotations

import uuid
from datetime import UTC, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import PlanStatus, TrainingPlan, User
from app.modules.plan.domain.engine import generate_plan
from app.modules.plan.domain.hash import inputs_hash, output_hash
from app.modules.plan.templates import load_plan_templates
from tests.helpers import API, PARQ_CLEARED, PARQ_LIMITED_Q5, bearer, iso_now, walk_onboarding


async def _push_active_plan(client, tokens: dict) -> None:
    headers = bearer(tokens["access_token"])
    plan_client_id = str(uuid.uuid4())
    session_client_id = str(uuid.uuid4())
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
    response = await client.post(
        f"{API}/sync/push",
        headers=headers,
        json={
            "training_plans": [
                {
                    "client_id": plan_client_id,
                    "version": 1,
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
        },
    )
    assert response.status_code == 200


async def test_proposal_request_accept_flow(client, session: AsyncSession) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED)
    await _push_active_plan(client, tokens)
    headers = bearer(tokens["access_token"])

    created = await client.post(
        f"{API}/proposals/requests",
        headers=headers,
        json={"reason_key": "weekly_review.progression_stalled", "reason_params": {}},
    )
    assert created.status_code == 200
    proposal_id = created.json()["id"]
    assert created.json()["status"] == "pending"

    listed = await client.get(f"{API}/proposals", headers=headers)
    assert listed.status_code == 200
    assert any(item["id"] == proposal_id for item in listed.json()["proposals"])

    decision_client_id = str(uuid.uuid4())
    decided = await client.post(
        f"{API}/proposals/{proposal_id}/decision",
        headers=headers,
        json={"decision": "accept", "client_id": decision_client_id},
    )
    assert decided.status_code == 200
    assert decided.json()["status"] == "accepted"

    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    active = await session.scalar(
        select(TrainingPlan).where(
            TrainingPlan.user_id == user.id,
            TrainingPlan.status == PlanStatus.active,
        )
    )
    assert active is not None
    assert active.version == 2


async def test_proposal_request_forbidden_when_plan_writes_blocked(client) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_LIMITED_Q5)
    headers = bearer(tokens["access_token"])
    response = await client.post(
        f"{API}/proposals/requests",
        headers=headers,
        json={"reason_key": "weekly_review.progression_stalled", "reason_params": {}},
    )
    assert response.status_code == 403
    assert response.json()["code"] == "account_state_not_allowed"
