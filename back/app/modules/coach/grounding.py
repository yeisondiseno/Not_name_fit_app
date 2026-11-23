"""Coach grounding context (TRD §7.9, §13.4)."""

from datetime import date, timedelta
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import (
    DailyCheckin,
    RecoveryScore,
    SleepLog,
    UserProfile,
    WorkoutLog,
)
from app.modules.nutrition.domain.anchors import compute_anchors
from app.modules.nutrition.trend import summarize_weight_trend
from app.modules.onboarding.domain.state import effective_screening_status
from app.modules.screening.service import get_current_screening, read_envelope

SCREENING_LINE = {
    "es": {
        "cleared": "- Evaluación de salud: apta",
        "limited": (
            "- Evaluación de salud: limitada (solo actividad ligera; derivar a un profesional "
            "antes de subir la intensidad)"
        ),
    },
    "en": {
        "cleared": "- Screening: cleared",
        "limited": (
            "- Screening: limited (light activity only; refer to a professional before "
            "raising intensity)"
        ),
    },
}

TREND_LINE = {
    "es": {
        "insufficient_data": "- Tendencia de peso (opt-in): datos insuficientes",
        "stable": "- Tendencia de peso (opt-in): promedio semanal estable",
        "down": "- Tendencia de peso (opt-in): promedio semanal a la baja",
        "up": "- Tendencia de peso (opt-in): promedio semanal al alza",
    },
    "en": {
        "insufficient_data": "- Weight trend (opt-in): insufficient data",
        "stable": "- Weight trend (opt-in): weekly average stable",
        "down": "- Weight trend (opt-in): weekly average easing down",
        "up": "- Weight trend (opt-in): weekly average trending up",
    },
}


async def build_grounding_context(session: AsyncSession, user_id: UUID, locale: str) -> str:
    today = date.today()
    window_start = today - timedelta(days=6)

    profile = await session.get(UserProfile, user_id)
    score = await session.scalar(
        select(RecoveryScore).where(RecoveryScore.user_id == user_id, RecoveryScore.date == today)
    )
    sleep = await session.scalar(
        select(SleepLog).where(
            SleepLog.user_id == user_id,
            SleepLog.date == today,
            SleepLog.deleted_at.is_(None),
        )
    )
    checkin = await session.scalar(
        select(DailyCheckin).where(
            DailyCheckin.user_id == user_id,
            DailyCheckin.date == today,
            DailyCheckin.deleted_at.is_(None),
        )
    )
    workouts = (
        await session.scalars(
            select(WorkoutLog).where(
                WorkoutLog.user_id == user_id,
                WorkoutLog.date >= window_start,
                WorkoutLog.date <= today,
                WorkoutLog.deleted_at.is_(None),
            )
        )
    ).all()
    sleep_week = (
        await session.scalars(
            select(SleepLog).where(
                SleepLog.user_id == user_id,
                SleepLog.date >= window_start,
                SleepLog.date <= today,
                SleepLog.deleted_at.is_(None),
            )
        )
    ).all()

    screening = await get_current_screening(session, user_id)
    screening_status = (
        effective_screening_status(screening.status.value, screening.clearance_confirmed_at)
        if screening is not None
        else None
    )
    limited = screening_status != "cleared"
    obstetric_flag = False
    if screening is not None:
        obstetric_flag = bool(read_envelope(screening).get("obstetric"))

    lang = "en" if locale.startswith("en") else "es"
    lines: list[str] = []

    if lang == "es":
        lines.append("Contexto del usuario (solo para orientar, no repetir literalmente):")
        lines.append(SCREENING_LINE["es"]["limited" if limited else "cleared"])
        if profile:
            lines.append(
                f"- Objetivo: {profile.goal.value}; entrena {profile.training_days_per_week} d/sem; "
                f"sueño objetivo {profile.target_sleep_hours}h"
            )
        if score:
            lines.append(
                f"- Índice hoy: {score.value}/100, banda {score.band.value}, "
                f"confianza {score.confidence.value}"
            )
        else:
            lines.append("- Índice hoy: sin datos suficientes")
        if sleep:
            lines.append(f"- Sueño anoche: {float(sleep.hours)}h, calidad {sleep.quality}/5")
        if checkin:
            lines.append(
                f"- Check-in: energía {checkin.energy}/5, ánimo {checkin.mood}/5, "
                f"agujetas {checkin.soreness}/5"
            )
        if workouts:
            recent = ", ".join(f"{w.date} {w.type.value} {w.duration_min}m RPE{w.rpe}" for w in workouts[:5])
            lines.append(f"- Entrenamientos recientes: {recent}")
        if sleep_week:
            avg = sum(float(s.hours) for s in sleep_week) / len(sleep_week)
            lines.append(f"- Promedio sueño 7d: {avg:.1f}h")
    else:
        lines.append("User context (for guidance only, do not repeat verbatim):")
        lines.append(SCREENING_LINE["en"]["limited" if limited else "cleared"])
        if profile:
            lines.append(
                f"- Goal: {profile.goal.value}; trains {profile.training_days_per_week} d/wk; "
                f"sleep target {profile.target_sleep_hours}h"
            )
        if score:
            lines.append(
                f"- Today's index: {score.value}/100, band {score.band.value}, "
                f"confidence {score.confidence.value}"
            )
        else:
            lines.append("- Today's index: insufficient data")
        if sleep:
            lines.append(f"- Last night sleep: {float(sleep.hours)}h, quality {sleep.quality}/5")
        if checkin:
            lines.append(
                f"- Check-in: energy {checkin.energy}/5, mood {checkin.mood}/5, "
                f"soreness {checkin.soreness}/5"
            )
        if workouts:
            recent = ", ".join(f"{w.date} {w.type.value} {w.duration_min}m RPE{w.rpe}" for w in workouts[:5])
            lines.append(f"- Recent workouts: {recent}")
        if sleep_week:
            avg = sum(float(s.hours) for s in sleep_week) / len(sleep_week)
            lines.append(f"- 7d sleep average: {avg:.1f}h")

    from app.modules.food_setup.service import build_food_flags_owner

    if profile is not None:
        food = await build_food_flags_owner(session, profile)
        food_line = {
            "es": f"- Comida: {'restringida' if food.status == 'restricted' else 'ok' if food.status == 'ok' else 'pendiente'}",
            "en": f"- Food: {food.status}",
        }
        lines.append(food_line[lang])

    if (
        profile
        and profile.food_setup_completed_at is not None
        and profile.weight_value is not None
        and profile.height_value is not None
    ):
        food = await build_food_flags_owner(session, profile)
        if food.status == "ok":
            from app.modules.profile.quantities import profile_height_cm, profile_weight_kg

            w_kg = profile_weight_kg(profile)
            h_cm = profile_height_cm(profile)
            if w_kg is not None and h_cm is not None:
                anchors = compute_anchors(
                    {
                        "goal": profile.goal.value,
                        "weight_kg": w_kg,
                        "height_cm": h_cm,
                    },
                    screening_status or "cleared",
                    obstetric_flag,
                    food_setup_completed=True,
                    food_flags={
                        "ed_signals": food.ed_signals,
                        "low_ea_signals": food.low_ea_signals,
                        "obstetric_or_lactation": food.obstetric_or_lactation,
                        "clinical_exclusion": food.clinical_exclusion,
                    },
                )
                if not anchors["guardrails"].get("anchors_hidden"):
                    if lang == "es":
                        lines.append(f"- Anclas de comida: fase {anchors['phase_key']}")
                    else:
                        lines.append(f"- Food anchors: phase {anchors['phase_key']}")

        if profile.weight_tracking_enabled and profile.weight_tracking_locked_at is None:
            trend = await summarize_weight_trend(session, user_id, today=today)
            lines.append(TREND_LINE[lang][trend])

    return "\n".join(lines)
