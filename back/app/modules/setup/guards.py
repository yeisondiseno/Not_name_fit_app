"""Server gates for Strength writes (Slice 2, TRD §7.14)."""

from __future__ import annotations

from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import UserProfile
from app.modules.config.flags import get_flags
from app.modules.onboarding.domain.state import is_v3_flow, profile_onboarding_variant
from app.shared.errors import ConflictError


async def assert_strength_writes_allowed(session: AsyncSession, user_id: UUID) -> None:
    profile = await session.get(UserProfile, user_id)
    if profile is None:
        raise ConflictError("Account not ready", code="setup_required")
    if not get_flags()["v3_training_setup"]:
        return
    if is_v3_flow(profile_onboarding_variant(profile)) and profile.training_setup_completed_at is None:
        raise ConflictError("Complete training setup first", code="setup_required")