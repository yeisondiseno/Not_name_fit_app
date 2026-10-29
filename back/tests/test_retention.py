"""Retention purge of old superseded screenings and blocked accounts (TRD §12.1)."""

from __future__ import annotations

import uuid
from datetime import UTC, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import (
    HealthScreening,
    IdentifierType,
    ScreeningStatus,
    User,
    UserProfile,
    UserStatus,
)
from app.modules.account.service import purge_expired
from app.shared.crypto import encrypt_json, health_screening_aad
from tests.helpers import PARQ_CLEARED


async def _user_with_profile(session: AsyncSession, *, blocked_at: datetime | None = None) -> User:
    user = User(
        identifier=f"retention-{uuid.uuid4().hex}@example.com",
        identifier_type=IdentifierType.email,
        status=UserStatus.active,
    )
    session.add(user)
    await session.flush()
    profile = UserProfile(user_id=user.id, blocked_at=blocked_at)
    session.add(profile)
    await session.flush()
    return user


async def _screening(
    session: AsyncSession,
    user: User,
    *,
    superseded_at: datetime | None,
) -> HealthScreening:
    row_id = uuid.uuid4()
    blob, key_id = encrypt_json(
        {
            "v": "parq7.v1",
            "answers": PARQ_CLEARED,
            "flagged": [],
            "obstetric": False,
            "clearance_wording": [],
        },
        aad=health_screening_aad(user.id, row_id, "parq7.v1"),
    )
    row = HealthScreening(
        id=row_id,
        user_id=user.id,
        client_id=uuid.uuid4(),
        questionnaire_version="parq7.v1",
        status=ScreeningStatus.cleared,
        answers_ciphertext=blob,
        encryption_key_id=key_id,
        answered_at=datetime.now(UTC) - timedelta(days=400),
        superseded_at=superseded_at,
    )
    session.add(row)
    await session.flush()
    return row


async def test_purge_expired_screenings_and_blocked_accounts(session: AsyncSession) -> None:
    now = datetime.now(UTC)
    old_user = await _user_with_profile(session)
    recent_user = await _user_with_profile(session)
    old_screening = await _screening(
        session, old_user, superseded_at=now - timedelta(days=400)
    )
    recent_screening = await _screening(
        session, recent_user, superseded_at=now - timedelta(days=10)
    )
    current_screening = await _screening(session, recent_user, superseded_at=None)

    stale_blocked = await _user_with_profile(session, blocked_at=now - timedelta(days=40))
    fresh_blocked = await _user_with_profile(session, blocked_at=now - timedelta(days=5))

    result = await purge_expired(session, now=now)
    assert result["superseded_screenings"] == 1
    assert result["blocked_accounts"] == 1

    assert await session.get(HealthScreening, old_screening.id) is None
    assert await session.get(HealthScreening, recent_screening.id) is not None
    assert await session.get(HealthScreening, current_screening.id) is not None
    assert await session.get(User, stale_blocked.id) is None
    assert await session.get(User, fresh_blocked.id) is not None
    still = await session.scalars(select(User).where(User.id == old_user.id))
    assert still.one() is not None
