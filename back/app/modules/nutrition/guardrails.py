"""Weight-tracking guardrails (TRD §13.3, FR-D07)."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import UserProfile
from app.shared.crypto import encrypt_json, user_profile_guardrail_aad


async def apply_obstetric_weight_lock(
    session: AsyncSession,
    profile: UserProfile,
    *,
    now: datetime | None = None,
) -> None:
    """Disable opt-in weight tracking when obstetric clearance is required."""
    stamp = now or datetime.now(UTC)
    if profile.weight_tracking_locked_at is not None:
        return
    profile.weight_tracking_locked_at = stamp
    profile.weight_tracking_enabled = False
    envelope: dict[str, Any] = {"v": "1", "reason": "obstetric"}
    blob, key_id = encrypt_json(envelope, aad=user_profile_guardrail_aad(profile.user_id))
    profile.guardrail_reason_ciphertext = blob
    profile.guardrail_reason_encryption_key_id = key_id
    profile.updated_at = stamp
    await session.flush()


async def apply_food_weight_lock(
    session: AsyncSession,
    profile: UserProfile,
    *,
    lock_sources: list[str],
    now: datetime | None = None,
) -> None:
    """Lock weight tracking when Food branch table says so (TRD §6.13)."""
    stamp = now or datetime.now(UTC)
    if not lock_sources:
        if profile.weight_tracking_locked_at is not None:
            profile.weight_tracking_locked_at = None
            profile.guardrail_reason_ciphertext = None
            profile.guardrail_reason_encryption_key_id = None
        profile.updated_at = stamp
        await session.flush()
        return
    if profile.weight_tracking_locked_at is not None:
        return
    profile.weight_tracking_locked_at = stamp
    profile.weight_tracking_enabled = False
    envelope: dict[str, Any] = {"v": "1", "lock_sources": lock_sources}
    blob, key_id = encrypt_json(envelope, aad=user_profile_guardrail_aad(profile.user_id))
    profile.guardrail_reason_ciphertext = blob
    profile.guardrail_reason_encryption_key_id = key_id
    profile.updated_at = stamp
    await session.flush()
