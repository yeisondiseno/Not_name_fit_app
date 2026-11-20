"""Slice D — obstetric flag locks weight tracking on screening submit."""

from __future__ import annotations

import uuid

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import BodyWeightLog, User, UserProfile
from tests.helpers import (
    API,
    PARQ_CLEARED,
    bearer,
    iso_now,
    patch_onboarding,
    post_consent,
    start_and_verify,
    submit_screening,
    v3_about_you_values,
)


async def test_obstetric_screening_locks_weight_tracking(
    client, session: AsyncSession
) -> None:
    tokens = await start_and_verify(client)
    await post_consent(client, tokens)
    about = await patch_onboarding(client, tokens, 1, v3_about_you_values())
    assert about.status_code == 200, about.text
    answers = dict(PARQ_CLEARED)
    answers["q6"] = True
    await submit_screening(client, tokens, answers, answered_in="training")

    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    profile = await session.get(UserProfile, user.id)
    assert profile is not None
    assert profile.weight_tracking_locked_at is not None
    assert profile.weight_tracking_enabled is False
    assert profile.guardrail_reason_ciphertext is not None
    assert profile.guardrail_reason_encryption_key_id is not None


async def test_body_weight_push_skipped_when_tracking_locked(
    client, session: AsyncSession
) -> None:
    tokens = await start_and_verify(client)
    await post_consent(client, tokens)
    about = await patch_onboarding(client, tokens, 1, v3_about_you_values())
    assert about.status_code == 200, about.text
    answers = dict(PARQ_CLEARED)
    answers["q6"] = True
    await submit_screening(client, tokens, answers, answered_in="training")

    headers = bearer(tokens["access_token"])
    push = await client.post(
        f"{API}/sync/push",
        headers=headers,
        json={
            "body_weight_logs": [
                {
                    "client_id": str(uuid.uuid4()),
                    "measured_on": "2026-10-20",
                    "weight_kg": 72.5,
                    "updated_at": iso_now(),
                }
            ]
        },
    )
    assert push.status_code == 200

    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    count = await session.scalar(
        select(func.count()).select_from(BodyWeightLog).where(BodyWeightLog.user_id == user.id)
    )
    assert count == 0
