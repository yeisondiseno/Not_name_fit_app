"""Plan proposal use cases (TRD §13.4)."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any, cast
from uuid import UUID, uuid4

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import (
    PainArea,
    PlanProposal,
    PlanSession,
    PlanStatus,
    ProposalStatus,
    SessionKind,
    TrainingPlan,
)
from app.modules.pain.sync import decrypt_area
from app.modules.plan.domain.hash import inputs_hash, output_hash
from app.modules.plan.service import (
    insert_plan_rows,
    plan_writes_allowed,
    supersede_active_plans,
)
from app.modules.plan.templates import load_plan_templates
from app.modules.proposals.domain.apply_diff import apply_diff
from app.modules.proposals.domain.safety import validate_applied_plan
from app.modules.proposals.domain.validate import validate_diff_document
from app.shared.errors import ConflictError, ForbiddenError, NotFoundError, UnprocessableError

VALIDATOR_VERSION = "1.1.0"
REASON_PROGRESSION = "weekly_review.progression_stalled"
REASON_RECOVERY = "weekly_review.recovery_deload"

SUPPORTED_REASONS = frozenset({REASON_PROGRESSION, REASON_RECOVERY})


def _plan_v0_from_sessions(plan: TrainingPlan, sessions: list[PlanSession]) -> dict[str, Any]:
    by_week: dict[int, dict[str, Any]] = {}
    for row in sorted(sessions, key=lambda item: (item.week_index, item.day_index)):
        week = by_week.setdefault(
            row.week_index,
            {
                "week_index": row.week_index,
                "is_deload": row.kind == SessionKind.deload,
                "sessions": [],
            },
        )
        if row.kind == SessionKind.deload:
            week["is_deload"] = True
        week["sessions"].append(
            {
                "day_index": row.day_index,
                "weekday": row.weekday,
                "kind": row.kind.value,
                "name_key": row.name_key,
                "planned_minutes": row.planned_minutes,
                "recurring_activity_kind": None,
                "exercises": list(row.exercises or []),
            }
        )
    snapshot = plan.inputs_snapshot or {}
    return {
        "schema": "training_plan.v0",
        "template_version": plan.template_version,
        "generator_version": plan.generator_version,
        "plan_name_key": snapshot.get("plan_name_key", "plan.name.fullBody"),
        "why_key": snapshot.get("why_key", "plan.why.twicePerMuscle"),
        "phase_key": snapshot.get("phase_key", "plan.phase.health"),
        "goal": snapshot.get("goal", "health"),
        "training_status": snapshot.get("training_status", "novice"),
        "days_per_week": snapshot.get("days_per_week", 3),
        "session_minutes": snapshot.get("session_minutes", 60),
        "equipment": snapshot.get("equipment", "full_gym"),
        "mesocycle_weeks": plan.mesocycle_weeks,
        "screening": {"status": snapshot.get("effective_screening_status", "cleared")},
        "weeks": [by_week[key] for key in sorted(by_week)],
    }


def _pick_progression_target(sessions: list[PlanSession]) -> tuple[int, str] | None:
    strength = [
        s
        for s in sessions
        if s.deleted_at is None and s.kind == SessionKind.strength and s.week_index == 1
    ]
    strength.sort(key=lambda item: item.day_index)
    for session in strength:
        exercises = session.exercises or []
        if not exercises:
            continue
        first = exercises[0]
        exercise_id = first.get("id") if isinstance(first, dict) else None
        if exercise_id:
            return session.day_index, str(exercise_id)
    return None


def build_diff_for_reason(
    reason_key: str,
    *,
    sessions: list[PlanSession],
    reason_params: dict[str, Any] | None = None,
) -> dict[str, Any]:
    _ = reason_params
    if reason_key == REASON_RECOVERY:
        return {
            "schema_version": "diff.schema.v1",
            "ops": [{"op": "deload_week", "volume_factor": 0.6, "rir_min": 3}],
        }
    if reason_key == REASON_PROGRESSION:
        target = _pick_progression_target(sessions)
        if target is None:
            raise UnprocessableError("No strength session to adjust", code="no_target_session")
        day_index, exercise_id = target
        return {
            "schema_version": "diff.schema.v1",
            "ops": [
                {
                    "op": "add_sets",
                    "session_day_index": day_index,
                    "exercise_id": exercise_id,
                    "sets": 1,
                }
            ],
        }
    raise UnprocessableError("Unknown reason_key", fields=["reason_key"])


async def _active_plan(session: AsyncSession, user_id: UUID) -> TrainingPlan:
    row = cast(
        TrainingPlan | None,
        await session.scalar(
            select(TrainingPlan).where(
                TrainingPlan.user_id == user_id,
                TrainingPlan.status == PlanStatus.active,
                TrainingPlan.deleted_at.is_(None),
            )
        ),
    )
    if row is None:
        raise NotFoundError("No active training plan")
    return row


async def _plan_sessions(session: AsyncSession, user_id: UUID, plan_id: UUID) -> list[PlanSession]:
    return list(
        (
            await session.scalars(
                select(PlanSession).where(
                    PlanSession.user_id == user_id,
                    PlanSession.plan_id == plan_id,
                    PlanSession.deleted_at.is_(None),
                )
            )
        ).all()
    )


async def _pending_proposal(session: AsyncSession, user_id: UUID) -> PlanProposal | None:
    return cast(
        PlanProposal | None,
        await session.scalar(
            select(PlanProposal).where(
                PlanProposal.user_id == user_id,
                PlanProposal.status == ProposalStatus.pending,
            )
        ),
    )


def proposal_to_dict(row: PlanProposal) -> dict[str, Any]:
    return {
        "id": str(row.id),
        "plan_id": str(row.plan_id),
        "base_plan_version": row.base_plan_version,
        "diff": row.diff,
        "reason_key": row.reason_key,
        "reason_params": row.reason_params,
        "status": row.status.value,
        "validator_version": row.validator_version,
        "created_at": row.created_at.isoformat(),
        "decided_at": row.decided_at.isoformat() if row.decided_at else None,
        "decision_client_id": (
            str(row.decision_client_id) if row.decision_client_id else None
        ),
    }


async def _active_pain_areas(session: AsyncSession, user_id: UUID) -> list[str]:
    rows = list(
        (
            await session.scalars(
                select(PainArea).where(
                    PainArea.user_id == user_id,
                    PainArea.deleted_at.is_(None),
                    PainArea.cleared_on.is_(None),
                )
            )
        ).all()
    )
    return [decrypt_area(row) for row in rows]


def _reject_invalid_proposal(
    *,
    session: AsyncSession,
    user_id: UUID,
    plan: TrainingPlan,
    diff: dict[str, Any],
    reason_key: str,
    reason_params: dict[str, Any],
) -> None:
    row = PlanProposal(
        user_id=user_id,
        plan_id=plan.id,
        base_plan_version=plan.version,
        diff=diff,
        reason_key=reason_key,
        reason_params=reason_params,
        status=ProposalStatus.rejected_invalid,
        validator_version=VALIDATOR_VERSION,
    )
    session.add(row)


async def _validate_safety_or_reject(
    session: AsyncSession,
    user_id: UUID,
    plan: TrainingPlan,
    plan_v0: dict[str, Any],
    modified: dict[str, Any],
    diff: dict[str, Any],
    reason_key: str,
    reason_params: dict[str, Any],
) -> None:
    templates = load_plan_templates()
    pain_areas = await _active_pain_areas(session, user_id)
    safety = validate_applied_plan(
        plan_v0,
        modified,
        equipment=str(plan_v0.get("equipment", "full_gym")),
        session_minutes=int(plan_v0.get("session_minutes", 60)),
        pain_areas=pain_areas,
        templates=templates,
    )
    if safety["valid"]:
        return
    _reject_invalid_proposal(
        session=session,
        user_id=user_id,
        plan=plan,
        diff=diff,
        reason_key=reason_key,
        reason_params=reason_params,
    )
    await session.commit()
    raise UnprocessableError("Proposal diff invalid", code=safety["code"])


async def create_proposal_request(
    session: AsyncSession,
    user_id: UUID,
    *,
    reason_key: str,
    reason_params: dict[str, Any] | None = None,
) -> dict[str, Any]:
    if not await plan_writes_allowed(session, user_id):
        raise ForbiddenError("Not available for this account", code="account_state_not_allowed")

    if reason_key not in SUPPORTED_REASONS:
        raise UnprocessableError("Unknown reason_key", fields=["reason_key"])

    if await _pending_proposal(session, user_id) is not None:
        raise ConflictError("A proposal is already pending", code="proposal_pending")

    plan = await _active_plan(session, user_id)
    sessions = await _plan_sessions(session, user_id, plan.id)
    diff = build_diff_for_reason(reason_key, sessions=sessions, reason_params=reason_params)

    validation = validate_diff_document(diff)
    if not validation["valid"]:
        row = PlanProposal(
            user_id=user_id,
            plan_id=plan.id,
            base_plan_version=plan.version,
            diff=diff,
            reason_key=reason_key,
            reason_params=reason_params or {},
            status=ProposalStatus.rejected_invalid,
            validator_version=VALIDATOR_VERSION,
        )
        session.add(row)
        await session.commit()
        raise UnprocessableError("Proposal diff invalid", code="proposal_invalid")

    plan_v0 = _plan_v0_from_sessions(plan, sessions)
    applied = apply_diff(plan_v0, diff)
    if not applied["ok"]:
        _reject_invalid_proposal(
            session=session,
            user_id=user_id,
            plan=plan,
            diff=diff,
            reason_key=reason_key,
            reason_params=reason_params or {},
        )
        await session.commit()
        raise UnprocessableError("Proposal diff invalid", code="proposal_invalid")

    modified = cast(dict[str, Any], applied["plan"])
    await _validate_safety_or_reject(
        session,
        user_id,
        plan,
        plan_v0,
        modified,
        diff,
        reason_key,
        reason_params or {},
    )

    row = PlanProposal(
        user_id=user_id,
        plan_id=plan.id,
        base_plan_version=plan.version,
        diff=diff,
        reason_key=reason_key,
        reason_params=reason_params or {},
        status=ProposalStatus.pending,
        validator_version=VALIDATOR_VERSION,
    )
    session.add(row)
    await session.commit()
    await session.refresh(row)
    return proposal_to_dict(row)


async def list_proposals(session: AsyncSession, user_id: UUID) -> dict[str, Any]:
    rows = list(
        (
            await session.scalars(
                select(PlanProposal)
                .where(
                    PlanProposal.user_id == user_id,
                    PlanProposal.status != ProposalStatus.rejected_invalid,
                )
                .order_by(PlanProposal.created_at.desc())
            )
        ).all()
    )
    return {"proposals": [proposal_to_dict(row) for row in rows]}


async def _apply_accepted_plan(
    session: AsyncSession,
    user_id: UUID,
    plan: TrainingPlan,
    sessions: list[PlanSession],
    diff: dict[str, Any],
    now: datetime,
) -> TrainingPlan:
    plan_v0 = _plan_v0_from_sessions(plan, sessions)
    result = apply_diff(plan_v0, diff)
    if not result["ok"]:
        raise UnprocessableError("Proposal no longer applies", code="proposal_invalid")

    modified = cast(dict[str, Any], result["plan"])
    await supersede_active_plans(session, user_id, now)

    inputs = dict(plan.inputs_snapshot)
    inputs["starts_on"] = plan.starts_on.isoformat()
    new_plan = await insert_plan_rows(
        session,
        user_id=user_id,
        plan=cast(Any, modified),
        inputs=inputs,
        starts_on=plan.starts_on,
        plan_client_id=uuid4(),
        activity_id_by_kind={},
        now=now,
    )
    new_plan.version = plan.version + 1
    new_plan.inputs_hash = inputs_hash(inputs)
    new_plan.output_hash = output_hash(modified)
    await session.flush()
    return new_plan


async def decide_proposal(
    session: AsyncSession,
    user_id: UUID,
    proposal_id: UUID,
    *,
    decision: str,
    client_id: UUID,
) -> dict[str, Any]:
    if decision not in ("accept", "dismiss"):
        raise UnprocessableError("Invalid decision", fields=["decision"])

    row = await session.get(PlanProposal, proposal_id)
    if row is None or row.user_id != user_id:
        raise NotFoundError("Proposal not found")

    if row.decision_client_id == client_id and row.decided_at is not None:
        return proposal_to_dict(row)

    if row.status != ProposalStatus.pending:
        raise ConflictError("Proposal is no longer pending", code="proposal_not_pending")

    now = datetime.now(UTC)
    row.decision_client_id = client_id
    row.decided_at = now

    if decision == "dismiss":
        row.status = ProposalStatus.dismissed
        await session.commit()
        await session.refresh(row)
        return proposal_to_dict(row)

    if not await plan_writes_allowed(session, user_id):
        raise ForbiddenError("Not available for this account", code="account_state_not_allowed")

    plan = await session.get(TrainingPlan, row.plan_id)
    if plan is None or plan.user_id != user_id or plan.version != row.base_plan_version:
        row.status = ProposalStatus.rejected_invalid
        await session.commit()
        raise UnprocessableError("Plan version changed", code="plan_version_mismatch")

    sessions = await _plan_sessions(session, user_id, plan.id)
    plan_v0 = _plan_v0_from_sessions(plan, sessions)
    preview = apply_diff(plan_v0, row.diff)
    if not preview["ok"]:
        row.status = ProposalStatus.rejected_invalid
        await session.commit()
        raise UnprocessableError("Proposal no longer applies", code="proposal_invalid")
    await _validate_safety_or_reject(
        session,
        user_id,
        plan,
        plan_v0,
        cast(dict[str, Any], preview["plan"]),
        row.diff,
        row.reason_key,
        dict(row.reason_params or {}),
    )
    await _apply_accepted_plan(session, user_id, plan, sessions, row.diff, now)
    row.status = ProposalStatus.accepted
    await session.commit()
    await session.refresh(row)
    payload = proposal_to_dict(row)
    payload["new_plan_version"] = plan.version + 1
    return payload
