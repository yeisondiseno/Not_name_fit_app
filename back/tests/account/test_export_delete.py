"""Account export/delete, blocked-user allow-list (TRD §7.7, §12.1)."""

from __future__ import annotations

import pytest
from sqlalchemy import func, select

pytestmark = pytest.mark.usefixtures("v2_onboarding")
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import HealthScreening, RecurringActivity, User
from app.modules.coach.rate_limit import export_rate_limiter
from tests.helpers import (
    API,
    PARQ_CLEARED,
    PARQ_LIMITED_Q5,
    bearer,
    post_consent,
    start_and_verify,
    walk_onboarding,
)


async def test_export_contains_decrypted_answers_and_no_store(client) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_LIMITED_Q5, weekdays=None)
    response = await client.get(
        f"{API}/account/export", headers=bearer(tokens["access_token"])
    )
    assert response.status_code == 200
    assert response.headers.get("cache-control") == "no-store"
    disposition = response.headers.get("content-disposition", "")
    assert "attachment" in disposition
    assert "not-name-fit-export-" in disposition
    body = response.json()
    assert body["format_version"] == 2
    assert "generated_at" in body
    assert body["account"]["identifier"] == tokens["identifier"]
    assert "profile" in body
    assert body["consents"]
    screenings = body["health_screenings"]
    assert screenings
    assert screenings[0]["answers"]["q5"] is True
    assert screenings[0]["status"] == "limited"
    for key in (
        "recurring_activities",
        "sleep_logs",
        "workout_logs",
        "daily_checkins",
        "nutrition_checkins",
        "recovery_scores",
        "coach_messages",
        "notification_preferences",
        "training_plans",
        "plan_sessions",
        "exercise_logs",
        "pain_areas",
    ):
        assert key in body


async def test_export_includes_plan_tables_for_cleared_user(client) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    response = await client.get(
        f"{API}/account/export", headers=bearer(tokens["access_token"])
    )
    assert response.status_code == 200
    body = response.json()
    assert body["training_plans"]
    assert body["plan_sessions"]
    plan = body["training_plans"][0]
    assert plan["status"] == "active"
    assert plan["version"] == 1
    assert isinstance(body["workout_logs"], list)
    assert isinstance(body["exercise_logs"], list)


async def test_export_rate_limited(client) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    export_rate_limiter.reset()
    for _ in range(3):
        ok = await client.get(f"{API}/account/export", headers=bearer(tokens["access_token"]))
        assert ok.status_code == 200
    limited = await client.get(f"{API}/account/export", headers=bearer(tokens["access_token"]))
    assert limited.status_code == 429
    assert limited.json()["detail"]["code"] == "rate_limited"


async def test_delete_cascades_screenings_and_activities(
    client, session: AsyncSession
) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_LIMITED_Q5, weekdays=None)
    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    user_id = user.id
    deleted = await client.delete(f"{API}/account", headers=bearer(tokens["access_token"]))
    assert deleted.status_code == 200
    assert deleted.json() == {"status": "deleted"}
    screenings = await session.scalar(
        select(func.count()).select_from(HealthScreening).where(HealthScreening.user_id == user_id)
    )
    activities = await session.scalar(
        select(func.count())
        .select_from(RecurringActivity)
        .where(RecurringActivity.user_id == user_id)
    )
    assert screenings == 0
    assert activities == 0


async def test_blocked_user_may_export_and_delete_but_not_sync_or_coach(client) -> None:
    tokens = await start_and_verify(client)
    blocked = await post_consent(client, tokens, age_confirmed=False)
    assert blocked.json()["account_state"] == "blocked"
    headers = bearer(tokens["access_token"])

    exported = await client.get(f"{API}/account/export", headers=headers)
    assert exported.status_code == 200

    push = await client.post(
        f"{API}/sync/push",
        headers=headers,
        json={"sleep_logs": [], "workout_logs": [], "daily_checkins": [], "nutrition_checkins": []},
    )
    assert push.status_code == 403
    assert push.json()["detail"]["code"] == "account_blocked"

    coach = await client.get(f"{API}/coach/messages", headers=headers)
    assert coach.status_code == 403
    assert coach.json()["detail"]["code"] == "account_blocked"

    deleted = await client.delete(f"{API}/account", headers=headers)
    assert deleted.status_code == 200
    assert deleted.json() == {"status": "deleted"}
