"""Health screening use cases (TRD §7.4). Answers are only ever stored encrypted."""

from __future__ import annotations

import uuid
from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Any
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.db.models import ClearanceKind, HealthScreening, ScreeningStatus, UserProfile
from app.modules.onboarding.domain.state import (
    SCREEN_HEALTH_CHECK,
    advance_step,
    effective_screening_status,
    profile_onboarding_variant,
    screens_for,
)
from app.modules.plan.service import supersede_active_plans
from app.modules.screening.domain.rules import (
    SUPPORTED_VERSIONS,
    InvalidAnswersError,
    derive_outcome,
    load_questionnaire,
)
from app.shared.crypto import decrypt_json, encrypt_json, health_screening_aad
from app.shared.errors import ConflictError, NotFoundError, UnprocessableError


@dataclass(frozen=True, slots=True)
class SubmitResult:
    status: str
    created: bool


async def get_current_screening(session: AsyncSession, user_id: UUID) -> HealthScreening | None:
    row: HealthScreening | None = await session.scalar(
        select(HealthScreening).where(
            HealthScreening.user_id == user_id, HealthScreening.superseded_at.is_(None)
        )
    )
    return row


def _aad(row: HealthScreening) -> bytes:
    return health_screening_aad(row.user_id, row.id, row.questionnaire_version)


def read_envelope(row: HealthScreening) -> dict[str, Any]:
    envelope: dict[str, Any] = decrypt_json(
        row.answers_ciphertext, row.encryption_key_id, aad=_aad(row)
    )
    return envelope


def _write_envelope(row: HealthScreening, envelope: dict[str, Any]) -> None:
    row.answers_ciphertext, row.encryption_key_id = encrypt_json(envelope, aad=_aad(row))


async def submit_screening(
    session: AsyncSession,
    profile: UserProfile,
    *,
    client_id: UUID,
    questionnaire_version: str,
    answers: dict[str, Any],
    answered_at: datetime,
    answered_in: str | None = None,
) -> SubmitResult:
    if questionnaire_version not in SUPPORTED_VERSIONS:
        raise UnprocessableError(
            "Unknown questionnaire version", fields=["questionnaire_version"]
        )
    questionnaire = load_questionnaire(questionnaire_version)
    try:
        outcome = derive_outcome(questionnaire, answers)
    except InvalidAnswersError as exc:
        raise UnprocessableError("Invalid answers", fields=["answers"]) from exc

    if profile.age_confirmed_at is None:
        raise ConflictError("Consent is required first", code="consent_required")

    if profile.onboarding_completed_at is not None:
        if profile.blocked_at is not None:
            raise ConflictError("Account is blocked", code="blocked")
        if answered_in not in ("training", "food"):
            raise UnprocessableError(
                "answered_in is required after onboarding",
                fields=["answered_in"],
            )
        store_answered_in = answered_in
    else:
        if profile.birth_year is None:
            raise ConflictError("Complete 'About you' first", code="step_out_of_order")
        if answered_in is not None:
            raise UnprocessableError(
                "answered_in is not accepted during onboarding",
                fields=["answered_in"],
            )
        store_answered_in = "onboarding_v2"

    user_id = profile.user_id
    existing = await session.scalar(
        select(HealthScreening).where(
            HealthScreening.user_id == user_id, HealthScreening.client_id == client_id
        )
    )
    if existing is not None:
        same = (
            existing.questionnaire_version == questionnaire_version
            and read_envelope(existing)["answers"] == dict(answers)
        )
        if not same:
            raise ConflictError("client_id already used", code="client_id_conflict")
        return SubmitResult(status=existing.status.value, created=False)

    now = datetime.now(UTC)
    current = await get_current_screening(session, user_id)
    if current is not None:
        current.superseded_at = now
        await session.flush()

    row = HealthScreening(
        id=uuid.uuid4(),
        user_id=user_id,
        client_id=client_id,
        questionnaire_version=questionnaire_version,
        status=ScreeningStatus(outcome.status),
        answered_at=answered_at if answered_at.tzinfo else answered_at.replace(tzinfo=UTC),
        answered_in=store_answered_in,
    )
    _write_envelope(
        row,
        {
            "v": questionnaire_version,
            "answers": {qid: answers[qid] for qid in questionnaire.question_ids},
            "flagged": list(outcome.flagged),
            "obstetric": outcome.requires_obstetric_clearance,
            "clearance_wording": [],
        },
    )
    session.add(row)

    if profile.onboarding_completed_at is None:
        profile.onboarding_step = advance_step(
            profile.onboarding_step,
            SCREEN_HEALTH_CHECK,
            screens_for(profile_onboarding_variant(profile)),
        )
        profile.updated_at = now
    else:
        if store_answered_in == "training":
            profile.training_setup_step = max(profile.training_setup_step, 1)
        elif store_answered_in == "food":
            profile.food_setup_step = max(profile.food_setup_step, 1)
        profile.updated_at = now
    if outcome.status == "limited":
        await supersede_active_plans(session, user_id, now)
    if outcome.requires_obstetric_clearance:
        from app.modules.nutrition.guardrails import apply_obstetric_weight_lock

        await apply_obstetric_weight_lock(session, profile, now=now)
    await session.commit()
    return SubmitResult(status=outcome.status, created=True)


def current_view(row: HealthScreening) -> dict[str, Any]:
    envelope = read_envelope(row)
    return {
        "status": row.status.value,
        "effective_status": effective_screening_status(
            row.status.value, row.clearance_confirmed_at
        ),
        "questionnaire_version": row.questionnaire_version,
        "flagged_questions": list(envelope["flagged"]),
        "requires_obstetric_clearance": bool(envelope["obstetric"]),
        "answered_at": row.answered_at.isoformat(),
        "clearance": (
            {
                "kind": row.clearance_kind.value if row.clearance_kind else None,
                "confirmed_at": row.clearance_confirmed_at.isoformat(),
            }
            if row.clearance_confirmed_at is not None
            else None
        ),
    }


async def confirm_clearance(
    session: AsyncSession, user_id: UUID, *, kind: ClearanceKind, wording_version: str
) -> HealthScreening:
    row = await get_current_screening(session, user_id)
    if row is None:
        raise NotFoundError("No health screening")
    if row.status == ScreeningStatus.cleared:
        raise ConflictError("Screening is not limited", code="not_limited")
    if wording_version not in get_settings().clearance_wording_versions:
        raise UnprocessableError(
            "Clearance wording version not accepted",
            code="wording_version_outdated",
            fields=["wording_version"],
        )
    envelope = read_envelope(row)
    required = ClearanceKind.obstetric if envelope["obstetric"] else ClearanceKind.general
    if kind != required:
        raise UnprocessableError(
            "Clearance kind does not match the flagged answers",
            code="clearance_kind_mismatch",
            fields=["kind"],
        )
    if row.clearance_confirmed_at is not None:
        return row

    now = datetime.now(UTC)
    envelope["clearance_wording"] = [
        *envelope.get("clearance_wording", []),
        {"version": wording_version, "kind": kind.value, "confirmed_at": now.isoformat()},
    ]
    _write_envelope(row, envelope)
    row.clearance_kind = kind
    row.clearance_confirmed_at = now
    await session.commit()
    return row
