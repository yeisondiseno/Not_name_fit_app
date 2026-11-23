"""Account lifecycle: block (age gate), export, delete, retention purge (TRD §6.6, §7.7)."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from decimal import Decimal
from typing import Any
from uuid import UUID

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import (
    BiologicalSex,
    BodyWeightLog,
    CoachMessage,
    Consent,
    DailyCheckin,
    EquipmentInventory,
    ExerciseLog,
    HealthScreening,
    NotificationPreferences,
    NutritionCheckin,
    PainArea,
    PlanProposal,
    PlanSession,
    RecoveryScore,
    RecurringActivity,
    SleepLog,
    TrainingPlan,
    UnitSystem,
    User,
    UserGoal,
    UserProfile,
    WorkoutLog,
)
from app.modules.onboarding.domain.state import effective_screening_status
from app.modules.pain.sync import decrypt_area
from app.modules.plan.service import supersede_active_plans
from app.shared.crypto import decrypt_json, health_screening_aad, user_profile_guardrail_aad

EXPORT_FORMAT_VERSION = 2
SUPERSEDED_SCREENING_RETENTION = timedelta(days=30)
BLOCKED_ACCOUNT_RETENTION = timedelta(days=30)


async def block_account(session: AsyncSession, profile: UserProfile, now: datetime) -> None:
    """Age gate failed: keep only the user row so the person can sign in and delete."""
    user_id = profile.user_id
    profile.blocked_at = now
    profile.onboarding_completed_at = None
    profile.age_confirmed_at = None
    profile.birth_year = None
    profile.biological_sex = BiologicalSex.unspecified
    profile.goal = UserGoal.health
    profile.training_experience = None
    profile.training_days_per_week = 3
    profile.training_weekdays = None
    profile.session_minutes = None
    profile.target_sleep_hours = Decimal("7.0")
    profile.weight_tracking_enabled = False
    profile.display_name = None
    profile.region_source = None
    profile.country = None
    profile.unit_system = UnitSystem.metric
    profile.weight_value = None
    profile.weight_unit = None
    profile.height_value = None
    profile.height_unit = None
    profile.training_place = None
    profile.training_setup_completed_at = None
    profile.food_setup_completed_at = None
    profile.sleep_setup_completed_at = None
    profile.training_setup_step = 0
    profile.food_setup_step = 0
    profile.sleep_setup_step = 0
    profile.usual_bedtime = None
    profile.usual_wake_time = None
    profile.sleep_quality_baseline = None
    profile.updated_at = now
    await supersede_active_plans(session, user_id, now)
    await session.execute(delete(Consent).where(Consent.user_id == user_id))
    await session.execute(delete(EquipmentInventory).where(EquipmentInventory.user_id == user_id))
    await session.execute(delete(HealthScreening).where(HealthScreening.user_id == user_id))
    await session.execute(delete(RecurringActivity).where(RecurringActivity.user_id == user_id))


async def delete_account(session: AsyncSession, user_id: UUID) -> None:
    # ON DELETE CASCADE removes every child row, incl. screenings and refresh tokens.
    await session.execute(delete(User).where(User.id == user_id))
    await session.commit()


async def purge_expired(session: AsyncSession, now: datetime | None = None) -> dict[str, int]:
    """Retention jobs run from the cron endpoint. Caller commits."""
    now = now or datetime.now(UTC)
    screenings = await session.execute(
        delete(HealthScreening)
        .where(
            HealthScreening.superseded_at.is_not(None),
            HealthScreening.superseded_at < now - SUPERSEDED_SCREENING_RETENTION,
        )
        .returning(HealthScreening.id)
    )
    blocked_ids = select(UserProfile.user_id).where(
        UserProfile.blocked_at.is_not(None),
        UserProfile.blocked_at < now - BLOCKED_ACCOUNT_RETENTION,
    )
    users = await session.execute(
        delete(User).where(User.id.in_(blocked_ids)).returning(User.id)
    )
    return {
        "superseded_screenings": len(screenings.all()),
        "blocked_accounts": len(users.all()),
    }


def _iso(value: datetime | None) -> str | None:
    return value.isoformat() if value is not None else None


def _screening_export(row: HealthScreening) -> dict[str, Any]:
    envelope = decrypt_json(
        row.answers_ciphertext,
        row.encryption_key_id,
        aad=health_screening_aad(row.user_id, row.id, row.questionnaire_version),
    )
    return {
        "questionnaire_version": row.questionnaire_version,
        "answers": envelope["answers"],
        "flagged_questions": envelope["flagged"],
        "requires_obstetric_clearance": envelope["obstetric"],
        "status": row.status.value,
        "effective_status": effective_screening_status(
            row.status.value, row.clearance_confirmed_at
        ),
        "answered_at": _iso(row.answered_at),
        "clearance": (
            {
                "kind": row.clearance_kind.value if row.clearance_kind else None,
                "confirmed_at": _iso(row.clearance_confirmed_at),
                "wording": envelope.get("clearance_wording", []),
            }
            if row.clearance_confirmed_at is not None
            else None
        ),
        "superseded_at": _iso(row.superseded_at),
        "created_at": _iso(row.created_at),
    }


def _pain_export(row: PainArea) -> dict[str, Any]:
    return {
        "client_id": str(row.client_id),
        "area": decrypt_area(row),
        "reported_on": row.reported_on.isoformat(),
        "cleared_on": row.cleared_on.isoformat() if row.cleared_on else None,
        "evaluation_prompted_at": _iso(row.evaluation_prompted_at),
        "deleted_at": _iso(row.deleted_at),
        "created_at": _iso(row.created_at),
    }


async def build_export(
    session: AsyncSession, user: User, profile_v2: dict[str, Any]
) -> dict[str, Any]:
    uid = user.id
    from app.modules.food_setup.service import load_food_envelope

    food_envelope = await load_food_envelope(session, uid)

    async def rows(model: Any) -> list[Any]:
        return list((await session.scalars(select(model).where(model.user_id == uid))).all())

    consents = await rows(Consent)
    screenings = sorted(await rows(HealthScreening), key=lambda r: r.created_at)
    activities = await rows(RecurringActivity)
    sleep = await rows(SleepLog)
    workouts = await rows(WorkoutLog)
    checkins = await rows(DailyCheckin)
    nutrition = await rows(NutritionCheckin)
    scores = await rows(RecoveryScore)
    plans = await rows(TrainingPlan)
    plan_sessions = await rows(PlanSession)
    exercise_logs = await rows(ExerciseLog)
    pain = await rows(PainArea)
    body_weights = await rows(BodyWeightLog)
    proposals = sorted(await rows(PlanProposal), key=lambda r: r.created_at)
    coach = sorted(await rows(CoachMessage), key=lambda r: r.created_at)
    prefs = await session.get(NotificationPreferences, uid)
    profile_row = await session.get(UserProfile, uid)
    plan_id_to_client = {p.id: p.client_id for p in plans}

    profile_export = dict(profile_v2)
    profile_export.pop("birth_date", None)
    if profile_row is not None:
        profile_export["weight_tracking_locked_at"] = _iso(profile_row.weight_tracking_locked_at)
        if profile_row.guardrail_reason_ciphertext and profile_row.guardrail_reason_encryption_key_id:
            profile_export["guardrail_reason"] = decrypt_json(
                profile_row.guardrail_reason_ciphertext,
                profile_row.guardrail_reason_encryption_key_id,
                aad=user_profile_guardrail_aad(uid),
            )
        else:
            profile_export["guardrail_reason"] = None

    return {
        "generated_at": datetime.now(UTC).isoformat(),
        "format_version": EXPORT_FORMAT_VERSION,
        "account": {"identifier": user.identifier, "created_at": _iso(user.created_at)},
        "profile": profile_export,
        "consents": [
            {
                "type": c.type.value,
                "version": c.version,
                "policy_locale": c.policy_locale.value if c.policy_locale else None,
                "granted_at": _iso(c.granted_at),
                "revoked_at": _iso(c.revoked_at),
            }
            for c in consents
        ],
        "health_screenings": [_screening_export(s) for s in screenings],
        "pain_areas": [_pain_export(p) for p in pain],
        "recurring_activities": [
            {
                "client_id": str(a.client_id),
                "kind": a.kind.value,
                "weekdays": list(a.weekdays),
                "minutes": a.minutes,
                "effort": a.effort.value,
                "updated_at": _iso(a.updated_at),
                "deleted_at": _iso(a.deleted_at),
            }
            for a in activities
        ],
        "sleep_logs": [
            {
                "client_id": str(s.client_id),
                "date": s.date.isoformat(),
                "hours": float(s.hours),
                "quality": s.quality,
                "bed_time": s.bed_time.strftime("%H:%M") if s.bed_time else None,
                "wake_time": s.wake_time.strftime("%H:%M") if s.wake_time else None,
                "deleted_at": _iso(s.deleted_at),
            }
            for s in sleep
        ],
        "workout_logs": [
            {
                "client_id": str(w.client_id),
                "date": w.date.isoformat(),
                "type": w.type.value,
                "duration_min": w.duration_min,
                "rpe": w.rpe,
                "plan_session_client_id": (
                    str(w.plan_session_client_id) if w.plan_session_client_id else None
                ),
                "outcome": w.outcome.value if w.outcome else None,
                "band_applied": w.band_applied,
                "source": w.source.value,
                "deleted_at": _iso(w.deleted_at),
            }
            for w in workouts
        ],
        "training_plans": [
            {
                "client_id": str(p.client_id),
                "version": p.version,
                "status": p.status.value,
                "template_version": p.template_version,
                "generator_version": p.generator_version,
                "inputs_snapshot": p.inputs_snapshot,
                "inputs_hash": p.inputs_hash,
                "output_hash": p.output_hash,
                "mesocycle_weeks": p.mesocycle_weeks,
                "starts_on": p.starts_on.isoformat(),
                "ends_on": p.ends_on.isoformat(),
                "deleted_at": _iso(p.deleted_at),
            }
            for p in plans
        ],
        "plan_sessions": [
            {
                "client_id": str(s.client_id),
                "plan_client_id": str(plan_id_to_client.get(s.plan_id, s.plan_id)),
                "week_index": s.week_index,
                "day_index": s.day_index,
                "weekday": s.weekday,
                "scheduled_on": s.scheduled_on.isoformat(),
                "kind": s.kind.value,
                "name_key": s.name_key,
                "planned_minutes": s.planned_minutes,
                "exercises": s.exercises,
                "deleted_at": _iso(s.deleted_at),
            }
            for s in plan_sessions
        ],
        "exercise_logs": [
            {
                "client_id": str(e.client_id),
                "workout_log_client_id": str(e.workout_log_client_id),
                "exercise_id": e.exercise_id,
                "set_index": e.set_index,
                "load_kg": (
                    float(e.load_value)
                    if e.load_value is not None
                    and e.load_unit is not None
                    and e.load_unit.value == "kg"
                    else None
                ),
                "reps": e.reps,
                "rir": e.rir,
                "deleted_at": _iso(e.deleted_at),
            }
            for e in exercise_logs
        ],
        "daily_checkins": [
            {
                "client_id": str(c.client_id),
                "date": c.date.isoformat(),
                "energy": c.energy,
                "mood": c.mood,
                "soreness": c.soreness,
                "pain_reported": c.pain_reported,
                "deleted_at": _iso(c.deleted_at),
            }
            for c in checkins
        ],
        "nutrition_checkins": [
            {
                "client_id": str(n.client_id),
                "date": n.date.isoformat(),
                "adherence": n.adherence,
                "hydration": n.hydration,
                "deleted_at": _iso(n.deleted_at),
            }
            for n in nutrition
        ],
        "body_weight_logs": [
            {
                "client_id": str(b.client_id),
                "measured_on": b.measured_on.isoformat(),
                "weight_value": float(b.weight_value),
                "weight_unit": b.weight_unit.value,
                "deleted_at": _iso(b.deleted_at),
            }
            for b in body_weights
        ],
        "plan_proposals": [
            {
                "id": str(item.id),
                "plan_id": str(item.plan_id),
                "base_plan_version": item.base_plan_version,
                "diff": item.diff,
                "reason_key": item.reason_key,
                "reason_params": item.reason_params,
                "status": item.status.value,
                "validator_version": item.validator_version,
                "created_at": _iso(item.created_at),
                "decided_at": _iso(item.decided_at),
                "decision_client_id": (
                    str(item.decision_client_id) if item.decision_client_id else None
                ),
            }
            for item in proposals
        ],
        "recovery_scores": [
            {
                "date": r.date.isoformat(),
                "value": r.value,
                "band": r.band.value,
                "confidence": r.confidence.value,
                "factors": r.factors,
                "ruleset_version": r.ruleset_version,
            }
            for r in scores
        ],
        "coach_messages": [
            {"role": m.role.value, "content": m.content, "created_at": _iso(m.created_at)}
            for m in coach
        ],
        "food_setup": food_envelope,
        "notification_preferences": (
            {
                "checkin_reminder_enabled": prefs.checkin_reminder_enabled,
                "checkin_reminder_time": prefs.checkin_reminder_time.strftime("%H:%M"),
                "band_alerts_enabled": prefs.band_alerts_enabled,
                "session_reminder_enabled": prefs.session_reminder_enabled,
                "food_reminder_enabled": prefs.food_reminder_enabled,
                "proposal_ready_enabled": prefs.proposal_ready_enabled,
                "red_band_alert_enabled": prefs.red_band_alert_enabled,
                "green_band_alert_enabled": prefs.green_band_alert_enabled,
                "timezone": prefs.timezone,
            }
            if prefs
            else None
        ),
    }
