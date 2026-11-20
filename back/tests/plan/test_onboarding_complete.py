"""Onboarding complete creates plan v1 when Slice B flag is on (TRD §13.1)."""

from __future__ import annotations

import pytest
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import PlanSession, TrainingPlan, User
from tests.helpers import PARQ_CLEARED, PARQ_LIMITED_Q5, complete_onboarding, walk_onboarding

pytestmark = pytest.mark.usefixtures("v2_onboarding")


async def test_complete_cleared_creates_active_plan(client, session: AsyncSession) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    plans = list(
        (await session.scalars(select(TrainingPlan).where(TrainingPlan.user_id == user.id))).all()
    )
    assert len(plans) == 1
    plan = plans[0]
    assert plan.version == 1
    assert plan.status.value == "active"
    assert plan.template_version == "plan_templates.v1"
    assert plan.inputs_hash
    assert plan.output_hash
    sessions = list(
        (await session.scalars(select(PlanSession).where(PlanSession.user_id == user.id))).all()
    )
    assert sessions
    assert any(row.kind.value == "strength" for row in sessions)
    assert all(row.client_id is not None for row in sessions)


async def test_complete_limited_does_not_insert_plan(client, session: AsyncSession) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_LIMITED_Q5, weekdays=None)
    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    count = await session.scalar(
        select(func.count()).select_from(TrainingPlan).where(TrainingPlan.user_id == user.id)
    )
    assert count == 0


async def test_complete_is_idempotent_does_not_duplicate_plan(
    client, session: AsyncSession
) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    replay = await complete_onboarding(client, tokens, [1, 3, 5])
    assert replay.status_code == 200
    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    count = await session.scalar(
        select(func.count()).select_from(TrainingPlan).where(TrainingPlan.user_id == user.id)
    )
    assert count == 1
