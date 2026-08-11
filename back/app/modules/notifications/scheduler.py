"""Reminder and band-alert scheduling (Slice 2 / Steps 63–64)."""

from __future__ import annotations

from datetime import UTC, date, datetime, time, timedelta
from typing import Any
from uuid import UUID
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import (
    NotificationPreferences,
    PushToken,
    RecoveryBand,
    ScheduledNotification,
    UserProfile,
)


def _next_local_reminder(
    reminder_time: time,
    timezone: str,
    *,
    after: datetime | None = None,
) -> datetime:
    tz = ZoneInfo(timezone)
    now = (after or datetime.now(UTC)).astimezone(tz)
    candidate = datetime.combine(now.date(), reminder_time, tzinfo=tz)
    if candidate <= now:
        candidate += timedelta(days=1)
    return candidate.astimezone(UTC)


async def schedule_checkin_reminder(
    session: AsyncSession,
    user_id: UUID,
    prefs: NotificationPreferences,
) -> ScheduledNotification:
    scheduled_for = _next_local_reminder(
        prefs.checkin_reminder_time,
        prefs.timezone,
    )
    row = ScheduledNotification(
        user_id=user_id,
        kind="checkin_reminder",
        scheduled_for=scheduled_for,
        payload={
            "title_es": "Check-in diario",
            "title_en": "Daily check-in",
            "body_es": "Registra cómo te sientes hoy en menos de un minuto.",
            "body_en": "Log how you feel today in under a minute.",
        },
    )
    session.add(row)
    return row


async def schedule_bedtime_reminder(
    session: AsyncSession,
    user_id: UUID,
    prefs: NotificationPreferences,
) -> ScheduledNotification | None:
    if not prefs.bedtime_reminder_enabled or prefs.bedtime_reminder_time is None:
        return None
    scheduled_for = _next_local_reminder(prefs.bedtime_reminder_time, prefs.timezone)
    row = ScheduledNotification(
        user_id=user_id,
        kind="bedtime_reminder",
        scheduled_for=scheduled_for,
        payload={
            "title_es": "Hora de dormir",
            "title_en": "Bedtime",
            "body_es": "Es hora de empezar tu rutina de sueño.",
            "body_en": "Time to start your wind-down routine.",
        },
    )
    session.add(row)
    return row


async def schedule_wake_reminder(
    session: AsyncSession,
    user_id: UUID,
    prefs: NotificationPreferences,
) -> ScheduledNotification | None:
    if not prefs.wake_reminder_enabled or prefs.wake_reminder_time is None:
        return None
    scheduled_for = _next_local_reminder(prefs.wake_reminder_time, prefs.timezone)
    row = ScheduledNotification(
        user_id=user_id,
        kind="wake_reminder",
        scheduled_for=scheduled_for,
        payload={
            "title_es": "Hora de despertar",
            "title_en": "Wake up",
            "body_es": "Buenos días — revisa tu índice de recuperación.",
            "body_en": "Good morning — check your recovery index.",
        },
    )
    session.add(row)
    return row


async def schedule_band_alert_if_needed(
    session: AsyncSession,
    user_id: UUID,
    score_date: date,
    band: RecoveryBand,
) -> ScheduledNotification | None:
    prefs = await session.get(NotificationPreferences, user_id)
    if prefs is None or not prefs.band_alerts_enabled:
        return None

    if band == RecoveryBand.red:
        kind = "band_red_rest"
        payload = {
            "title_es": "Descanso sugerido",
            "title_en": "Rest suggested",
            "body_es": "Tu índice está en banda roja. Prioriza recuperación hoy.",
            "body_en": "Your index is in the red band. Prioritize recovery today.",
        }
    elif band == RecoveryBand.green:
        kind = "band_green_ready"
        payload = {
            "title_es": "Buen momento para entrenar",
            "title_en": "Good time to train",
            "body_es": "Tu recuperación está en verde. Aprovecha si te sientes bien.",
            "body_en": "Recovery is green. Train if you feel ready.",
        }
    else:
        return None

    existing = await session.scalar(
        select(ScheduledNotification).where(
            ScheduledNotification.user_id == user_id,
            ScheduledNotification.kind == kind,
            ScheduledNotification.sent_at.is_(None),
            ScheduledNotification.scheduled_for >= datetime.now(UTC) - timedelta(hours=12),
        )
    )
    if existing is not None:
        return None

    row = ScheduledNotification(
        user_id=user_id,
        kind=kind,
        scheduled_for=datetime.now(UTC),
        payload={**payload, "score_date": score_date.isoformat()},
    )
    session.add(row)
    return row


async def process_due_notifications(session: AsyncSession) -> dict[str, Any]:
    """Mark due jobs as sent and return Expo push payloads for delivery."""
    now = datetime.now(UTC)
    due = (
        await session.scalars(
            select(ScheduledNotification).where(
                ScheduledNotification.scheduled_for <= now,
                ScheduledNotification.sent_at.is_(None),
            )
        )
    ).all()

    deliveries: list[dict[str, Any]] = []
    for job in due:
        profile = await session.get(UserProfile, job.user_id)
        locale = profile.locale.value if profile else "es"
        lang = "en" if str(locale).startswith("en") else "es"
        payload = job.payload or {}
        title = payload.get(f"title_{lang}", payload.get("title_es", "Not_name_fit_app"))
        body = payload.get(f"body_{lang}", payload.get("body_es", ""))

        tokens = (
            await session.scalars(
                select(PushToken.expo_token).where(
                    PushToken.user_id == job.user_id,
                    PushToken.revoked_at.is_(None),
                )
            )
        ).all()

        for token in tokens:
            deliveries.append(
                {
                    "to": token,
                    "title": title,
                    "body": body,
                    "data": {"kind": job.kind, "user_id": str(job.user_id)},
                }
            )

        job.sent_at = now

        if job.kind == "checkin_reminder":
            prefs = await session.get(NotificationPreferences, job.user_id)
            if prefs and prefs.checkin_reminder_enabled:
                await schedule_checkin_reminder(session, job.user_id, prefs)
        elif job.kind == "bedtime_reminder":
            prefs = await session.get(NotificationPreferences, job.user_id)
            if prefs and prefs.bedtime_reminder_enabled and prefs.bedtime_reminder_time is not None:
                await schedule_bedtime_reminder(session, job.user_id, prefs)
        elif job.kind == "wake_reminder":
            prefs = await session.get(NotificationPreferences, job.user_id)
            if prefs and prefs.wake_reminder_enabled and prefs.wake_reminder_time is not None:
                await schedule_wake_reminder(session, job.user_id, prefs)

    await session.commit()
    return {"processed": len(due), "deliveries": deliveries}


async def maybe_schedule_band_alert_after_score(
    session: AsyncSession,
    user_id: UUID,
    score_date: date,
    band: RecoveryBand,
) -> None:
    await schedule_band_alert_if_needed(session, user_id, score_date, band)
