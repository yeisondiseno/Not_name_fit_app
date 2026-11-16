"""Plan review persistence and server-side decision recompute."""

from __future__ import annotations

from datetime import UTC, date, datetime, timedelta
from typing import Any, cast
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import (
    ExerciseLog,
    PlanReview,
    PlanStatus,
    ReviewDecision,
    ReviewKind,
    SetState,
    SetType,
    TrainingPlan,
    WorkoutLog,
)
from app.modules.plan.domain.closing import (
    closing_function_version,
    evaluate_closing,
    evaluate_week_two,
)
from app.modules.plan_reviews.schemas import validate_inputs_summary
from app.shared.errors import ConflictError, NotFoundError, UnprocessableError

HANDOFF_DECISIONS = frozenset({"reduce_days_or_minutes", "add_day"})


def review_to_dict(row: PlanReview) -> dict[str, Any]:
    decision = row.server_decision_code or row.decision_code
    return {
        "id": str(row.id),
        "client_id": str(row.client_id),
        "plan_id": str(row.plan_id),
        "kind": row.kind.value,
        "function_version": row.function_version,
        "decision_code": row.decision_code.value,
        "server_decision_code": decision.value if decision else None,
        "inputs_summary": row.inputs_summary,
        "proposal_id": str(row.proposal_id) if row.proposal_id else None,
        "handoff_required": row.handoff_required,
        "handoff_reasons": list(row.handoff_reasons or []),
        "server_verified_at": row.server_verified_at.isoformat() if row.server_verified_at else None,
        "created_at": row.created_at.isoformat(),
    }


def _coerce_decision(code: str) -> ReviewDecision:
    try:
        return ReviewDecision(code)
    except ValueError as exc:
        raise UnprocessableError("Unknown decision_code", fields=["decision_code"]) from exc


async def _plan_for_user(session: AsyncSession, user_id: UUID, plan_id: UUID) -> TrainingPlan:
    row = cast(
        TrainingPlan | None,
        await session.scalar(
            select(TrainingPlan).where(
                TrainingPlan.id == plan_id,
                TrainingPlan.user_id == user_id,
                TrainingPlan.deleted_at.is_(None),
            )
        ),
    )
    if row is None:
        raise NotFoundError("Plan not found")
    return row


async def _assemble_inputs(
    session: AsyncSession,
    user_id: UUID,
    plan: TrainingPlan,
    summary: dict[str, Any],
) -> dict[str, Any]:
    deload_week = plan.mesocycle_weeks
    load_week_indices = [w for w in range(1, deload_week) if w <= plan.mesocycle_weeks]

    session_rows = (
        await session.scalars(
            select(WorkoutLog).where(
                WorkoutLog.user_id == user_id,
                WorkoutLog.deleted_at.is_(None),
                WorkoutLog.date >= plan.starts_on,
                WorkoutLog.date <= plan.ends_on,
            )
        )
    ).all()

    workout_clients = [row.client_id for row in session_rows]
    set_count = 0
    if workout_clients:
        set_count = int(
            await session.scalar(
                select(func.count())
                .select_from(ExerciseLog)
                .where(
                    ExerciseLog.user_id == user_id,
                    ExerciseLog.deleted_at.is_(None),
                    ExerciseLog.workout_log_client_id.in_(workout_clients),
                    ExerciseLog.set_type == SetType.working,
                    ExerciseLog.state == SetState.done,
                )
            )
            or 0
        )

    sessions_with_logs = len({row.client_id for row in session_rows if row.sets_done}) or (
        len(workout_clients) if set_count > 0 else 0
    )

    metrics: dict[str, Any] = dict(summary)
    if set_count > 0 or sessions_with_logs > 0:
        metrics.setdefault("sessions_with_set_logs", sessions_with_logs)

    yellow_red = 0
    for row in session_rows:
        if row.band_applied in ("yellow", "red"):
            yellow_red = max(yellow_red, 1)
    metrics.setdefault("yellow_red_days_max_per_week", yellow_red)

    if session_rows:
        rpe_values = [float(row.rpe) for row in session_rows if row.rpe is not None]
        if rpe_values:
            metrics.setdefault("avg_rpe", sum(rpe_values) / len(rpe_values))

    metrics.setdefault("adherence_rate", summary.get("adherence_rate", 0.0))
    metrics.setdefault("progress_main_lifts_rate", summary.get("progress_main_lifts_rate", 0.0))
    metrics.setdefault("rir_drift_max", summary.get("rir_drift_max", 0.0))
    metrics.setdefault("pain_events_total", summary.get("pain_events_total", 0))
    metrics.setdefault("pain_substitutions", summary.get("pain_substitutions", 0))
    metrics.setdefault("lifts_down_sessions", summary.get("lifts_down_sessions", 0))
  # load_week_indices reserved for future week-scoped aggregation
    _ = load_week_indices
    return metrics


def _review_eligible(plan: TrainingPlan, kind: ReviewKind, *, today: date | None = None) -> bool:
    today = today or datetime.now(UTC).date()
    snapshot = plan.inputs_snapshot or {}
    test_mode = bool(snapshot.get("test_mode"))

    if kind == ReviewKind.week2:
        second_week_start = plan.starts_on + timedelta(days=7)
        return today >= second_week_start

    if kind == ReviewKind.closing:
        if test_mode:
            return True
        last_week_start = plan.ends_on - timedelta(days=6)
        return today >= last_week_start

    return False


def _handoff_for_decision(code: ReviewDecision) -> tuple[bool, list[str]]:
    if code in HANDOFF_DECISIONS:
        return True, ["nutrition_days_or_minutes"]
    return False, []


async def create_plan_review(
    session: AsyncSession,
    user_id: UUID,
    *,
    client_id: UUID,
    plan_id: UUID,
    kind: str,
    function_version: str,
    decision_code: str,
    inputs_summary: dict[str, Any],
) -> dict[str, Any]:
    invalid = validate_inputs_summary(inputs_summary)
    if invalid:
        raise UnprocessableError("Invalid inputs_summary", fields=invalid)

    expected_version = closing_function_version()
    if function_version != expected_version:
        raise UnprocessableError("Unknown function_version", fields=["function_version"])

    review_kind = ReviewKind(kind)
    client_decision = _coerce_decision(decision_code)

    existing_client = cast(
        PlanReview | None,
        await session.scalar(
            select(PlanReview).where(
                PlanReview.user_id == user_id,
                PlanReview.client_id == client_id,
            )
        ),
    )
    if existing_client is not None:
        return review_to_dict(existing_client)

    plan = await _plan_for_user(session, user_id, plan_id)

    if not _review_eligible(plan, review_kind):
        raise ConflictError("Review is not due yet", code="review_not_due")

    existing_kind = cast(
        PlanReview | None,
        await session.scalar(
            select(PlanReview).where(
                PlanReview.user_id == user_id,
                PlanReview.plan_id == plan_id,
                PlanReview.kind == review_kind,
            )
        ),
    )
    if existing_kind is not None:
        raise ConflictError("Review already recorded for this plan", code="review_exists")

    assembled = await _assemble_inputs(session, user_id, plan, inputs_summary)
    if review_kind == ReviewKind.week2:
        computed = evaluate_week_two(assembled)
    else:
        computed = evaluate_closing(assembled)

    server_code = _coerce_decision(str(computed["decision_code"]))
    handoff_required, handoff_reasons = _handoff_for_decision(server_code)

    now = datetime.now(UTC)
    row = PlanReview(
        user_id=user_id,
        client_id=client_id,
        plan_id=plan.id,
        kind=review_kind,
        function_version=function_version,
        decision_code=client_decision,
        inputs_summary=inputs_summary,
        server_decision_code=server_code,
        server_verified_at=now,
        handoff_required=handoff_required,
        handoff_reasons=handoff_reasons,
    )
    session.add(row)
    await session.commit()
    await session.refresh(row)

    if client_decision != server_code:
        # Server wins; mismatch is observable via server_decision_code only (no payload logging).
        pass

    return review_to_dict(row)


async def get_current_plan_review(
    session: AsyncSession,
    user_id: UUID,
) -> dict[str, Any]:
    plan = cast(
        TrainingPlan | None,
        await session.scalar(
            select(TrainingPlan).where(
                TrainingPlan.user_id == user_id,
                TrainingPlan.status == PlanStatus.active,
                TrainingPlan.deleted_at.is_(None),
            )
        ),
    )
    if plan is None:
        raise NotFoundError("No active training plan")

    row = cast(
        PlanReview | None,
        await session.scalar(
            select(PlanReview)
            .where(PlanReview.user_id == user_id, PlanReview.plan_id == plan.id)
            .order_by(PlanReview.created_at.desc())
        ),
    )
    if row is None:
        raise NotFoundError("No plan review")
    return review_to_dict(row)