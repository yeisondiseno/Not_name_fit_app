"""Food setup persistence and status (TRD §6.13, §7.14)."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any, cast
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import FoodSetup, UserProfile
from app.modules.food_setup.schemas import FoodFlagsOwner, FoodStatusPublic
from app.modules.nutrition.domain.food_branches import (
    derive_food_branches,
    load_food_branches_ruleset,
)
from app.modules.onboarding.domain.state import effective_screening_status
from app.modules.plan.service import current_screening
from app.shared.crypto import decrypt_json, encrypt_json, food_setups_aad


def _envelope_version() -> str:
    fb = load_food_branches_ruleset()
    return f"{fb['version']}+{fb['question_set_version']}"


async def load_food_envelope(session: AsyncSession, user_id: UUID) -> dict[str, Any] | None:
    row = await session.get(FoodSetup, user_id)
    if row is None:
        return None
    aad = food_setups_aad(user_id, row.revision)
    return cast(dict[str, Any], decrypt_json(row.answers_ciphertext, row.encryption_key_id, aad=aad))


async def save_food_envelope(
    session: AsyncSession,
    user_id: UUID,
    envelope: dict[str, Any],
    *,
    client_updated_at: datetime,
) -> FoodSetup:
    row = await session.get(FoodSetup, user_id)
    now = datetime.now(UTC)
    if row is None:
        revision = 1
        row = FoodSetup(
            user_id=user_id,
            revision=revision,
            food_setup_version=_envelope_version(),
            answers_ciphertext=b"",
            encryption_key_id="",
            client_updated_at=client_updated_at,
            server_updated_at=now,
        )
        session.add(row)
    else:
        row.revision += 1
        row.food_setup_version = _envelope_version()
    aad = food_setups_aad(user_id, row.revision)
    blob, key_id = encrypt_json(envelope, aad=aad)
    row.answers_ciphertext = blob
    row.encryption_key_id = key_id
    row.client_updated_at = client_updated_at
    row.server_updated_at = now
    await session.flush()
    return row


def training_flags_from_envelope(
    envelope: dict[str, Any] | None,
    *,
    screening_limited: bool,
    screening_obstetric: bool,
) -> dict[str, bool]:
    if envelope is None:
        return {
            "ed_signals": False,
            "low_ea_signals": False,
            "obstetric_or_lactation": screening_obstetric,
            "clinical_exclusion": False,
        }
    f3 = envelope.get("f3") or {}
    f4 = envelope.get("f4_triggers") or {}
    derived = derive_food_branches(
        f4_stored=f4,
        f3=f3,
        screening_limited=screening_limited,
        screening_obstetric=screening_obstetric,
        breastfeeding=bool(f3.get("breastfeeding")),
    )
    return cast(dict[str, bool], derived["training_flags"])


def public_food_status(
    profile: UserProfile,
    training_flags: dict[str, bool],
) -> FoodStatusPublic:
    if profile.food_setup_completed_at is None:
        return "pending"
    if any(
        [
            training_flags.get("ed_signals"),
            training_flags.get("low_ea_signals"),
            training_flags.get("clinical_exclusion"),
            training_flags.get("obstetric_or_lactation"),
        ]
    ):
        return "restricted"
    return "ok"


async def build_food_flags_owner(
    session: AsyncSession,
    profile: UserProfile,
) -> FoodFlagsOwner:
    screening = await current_screening(session, profile.user_id)
    screening_limited = False
    screening_obstetric = False
    if screening is not None:
        eff = effective_screening_status(
            screening.status.value,
            screening.clearance_confirmed_at,
        )
        screening_limited = eff != "cleared"
        screening_obstetric = screening.status.value == "limited" and (
            screening.clearance_kind is not None
        )

    envelope = await load_food_envelope(session, profile.user_id)
    training = training_flags_from_envelope(
        envelope,
        screening_limited=screening_limited,
        screening_obstetric=screening_obstetric,
    )
    referral: str | None = None
    if envelope is not None:
        f3 = envelope.get("f3") or {}
        f4 = envelope.get("f4_triggers") or {}
        derived = derive_food_branches(
            f4_stored=f4,
            f3=f3,
            screening_limited=screening_limited,
            screening_obstetric=screening_obstetric,
            breastfeeding=bool(f3.get("breastfeeding")),
        )
        referral = derived["referral_key"]

    locked = profile.weight_tracking_locked_at is not None
    return FoodFlagsOwner(
        food_setup_completed=profile.food_setup_completed_at is not None,
        ed_signals=training["ed_signals"],
        low_ea_signals=training["low_ea_signals"],
        obstetric_or_lactation=training["obstetric_or_lactation"],
        clinical_exclusion=training["clinical_exclusion"],
        weight_tracking_locked=locked,
        referral_key=referral,
        status=public_food_status(profile, training),
    )