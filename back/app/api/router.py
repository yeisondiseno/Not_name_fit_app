from datetime import UTC, date, datetime, time
from decimal import Decimal
import re
from typing import Any
from uuid import UUID

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import auth_service, current_user_id, db_session, map_app_error
from app.config import get_settings
from app.db.models import (
    LocaleCode,
    NotificationPreferences,
    PushPlatform,
    PushToken,
    RecoveryScore,
    User,
    UserGoal,
    UserProfile,
    VerificationPurpose,
)
from app.modules.auth.service import AuthService
from app.modules.coach.rate_limit import check_auth_rate, check_coach_rate, check_verify_rate
from app.modules.coach.service import CoachCapError, coach_service
from app.modules.logs.sync_service import apply_push, pull_changes
from app.modules.notifications.scheduler import (
    process_due_notifications,
    schedule_bedtime_reminder,
    schedule_checkin_reminder,
    schedule_wake_reminder,
)
from app.modules.recovery.recompute import ensure_active_ruleset, load_ruleset_json
from app.shared.errors import AppError

router = APIRouter(prefix="/api/v1")

TIME_PATTERN = r"^([01]\d|2[0-3]):[0-5]\d$"


def _validate_hhmm(value: str) -> str:
    if not re.match(TIME_PATTERN, value):
        raise ValueError("Time must be HH:MM in 24h format")
    return value


class RegisterRequest(BaseModel):
    identifier: str


class VerifyRequest(BaseModel):
    identifier: str
    code: str
    consent_version: str = "1.0"
    purpose: str = "register"


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    expires_in: int
    token_type: str = "bearer"


class ProfileResponse(BaseModel):
    goal: str
    training_days_per_week: int
    target_sleep_hours: float
    desired_wake_time: str | None = None
    locale: str
    country: str


class ProfileUpdateRequest(BaseModel):
    goal: str | None = None
    training_days_per_week: int | None = Field(default=None, ge=0, le=7)
    target_sleep_hours: float | None = Field(default=None, ge=3, le=14)
    desired_wake_time: str | None = None
    locale: str | None = None
    country: str | None = None

    @field_validator("desired_wake_time")
    @classmethod
    def validate_desired_wake_time(cls, value: str | None) -> str | None:
        if value is None:
            return value
        return _validate_hhmm(value)


class SyncPushRequest(BaseModel):
    sleep_logs: list[dict[str, Any]] = Field(default_factory=list)
    workout_logs: list[dict[str, Any]] = Field(default_factory=list)
    daily_checkins: list[dict[str, Any]] = Field(default_factory=list)
    nutrition_checkins: list[dict[str, Any]] = Field(default_factory=list)


class NotificationPrefsResponse(BaseModel):
    checkin_reminder_enabled: bool
    checkin_reminder_time: str
    band_alerts_enabled: bool
    bedtime_reminder_enabled: bool
    bedtime_reminder_time: str | None = None
    wake_reminder_enabled: bool
    wake_reminder_time: str | None = None
    night_mode_auto_enabled: bool
    timezone: str


class NotificationPrefsUpdate(BaseModel):
    checkin_reminder_enabled: bool | None = None
    checkin_reminder_time: str | None = None
    band_alerts_enabled: bool | None = None
    bedtime_reminder_enabled: bool | None = None
    bedtime_reminder_time: str | None = None
    wake_reminder_enabled: bool | None = None
    wake_reminder_time: str | None = None
    night_mode_auto_enabled: bool | None = None
    timezone: str | None = None
    expo_token: str | None = None

    @field_validator("checkin_reminder_time", "bedtime_reminder_time", "wake_reminder_time")
    @classmethod
    def validate_reminder_times(cls, value: str | None) -> str | None:
        if value is None:
            return value
        return _validate_hhmm(value)


GOAL_TO_API = {
    UserGoal.recover_better: "health",
    UserGoal.perform_more: "performance",
    UserGoal.maintain: "fat_loss",
}
API_TO_GOAL = {v: k for k, v in GOAL_TO_API.items()}


def profile_response(row: UserProfile) -> ProfileResponse:
    return ProfileResponse(
        goal=GOAL_TO_API.get(row.goal, "performance"),
        training_days_per_week=row.training_days_per_week,
        target_sleep_hours=float(row.target_sleep_hours),
        desired_wake_time=row.desired_wake_time.strftime("%H:%M") if row.desired_wake_time else None,
        locale=row.locale.value,
        country=row.country,
    )


def _time_to_str(value: time | None) -> str | None:
    return value.strftime("%H:%M") if value else None


def _parse_time(value: str) -> time:
    hour, minute = value.split(":")
    return datetime.strptime(f"{hour}:{minute}", "%H:%M").time()


def notification_prefs_response(prefs: NotificationPreferences) -> NotificationPrefsResponse:
    return NotificationPrefsResponse(
        checkin_reminder_enabled=prefs.checkin_reminder_enabled,
        checkin_reminder_time=prefs.checkin_reminder_time.strftime("%H:%M"),
        band_alerts_enabled=prefs.band_alerts_enabled,
        bedtime_reminder_enabled=prefs.bedtime_reminder_enabled,
        bedtime_reminder_time=_time_to_str(prefs.bedtime_reminder_time),
        wake_reminder_enabled=prefs.wake_reminder_enabled,
        wake_reminder_time=_time_to_str(prefs.wake_reminder_time),
        night_mode_auto_enabled=prefs.night_mode_auto_enabled,
        timezone=prefs.timezone,
    )


@router.post("/auth/register")
async def register(
    body: RegisterRequest,
    session: AsyncSession = Depends(db_session),
    auth: AuthService = Depends(auth_service),
) -> dict[str, str]:
    if not check_auth_rate(body.identifier):
        raise HTTPException(status_code=429, detail="Too many auth attempts")
    try:
        user, code = await auth.register(session, body.identifier)
    except AppError as exc:
        raise map_app_error(exc) from exc
    response: dict[str, str] = {"user_id": str(user.id)}
    if get_settings().environment == "development":
        response["dev_code"] = code
    return response


@router.post("/auth/verify")
async def verify(
    body: VerifyRequest,
    session: AsyncSession = Depends(db_session),
    auth: AuthService = Depends(auth_service),
) -> TokenResponse:
    if not check_verify_rate(body.identifier):
        raise HTTPException(status_code=429, detail="Too many verification attempts")
    try:
        purpose = (
            VerificationPurpose.login
            if body.purpose == "login"
            else VerificationPurpose.register
        )
        tokens = await auth.verify_code(
            session,
            body.identifier,
            body.code,
            purpose=purpose,
            consent_version=body.consent_version,
        )
    except AppError as exc:
        raise map_app_error(exc) from exc
    return TokenResponse(
        access_token=tokens.access_token,
        refresh_token=tokens.refresh_token,
        expires_in=tokens.expires_in,
    )


@router.post("/auth/login")
async def login(
    body: RegisterRequest,
    session: AsyncSession = Depends(db_session),
    auth: AuthService = Depends(auth_service),
) -> dict[str, str]:
    if not check_auth_rate(body.identifier):
        raise HTTPException(status_code=429, detail="Too many auth attempts")
    try:
        user, code = await auth.login(session, body.identifier)
    except AppError as exc:
        raise map_app_error(exc) from exc
    response: dict[str, str] = {"user_id": str(user.id)}
    if get_settings().environment == "development":
        response["dev_code"] = code
    return response


class RefreshRequest(BaseModel):
    refresh_token: str


@router.post("/auth/refresh")
async def refresh(
    body: RefreshRequest,
    session: AsyncSession = Depends(db_session),
    auth: AuthService = Depends(auth_service),
) -> TokenResponse:
    try:
        tokens = await auth.refresh(session, body.refresh_token)
    except AppError as exc:
        raise map_app_error(exc) from exc
    return TokenResponse(
        access_token=tokens.access_token,
        refresh_token=tokens.refresh_token,
        expires_in=tokens.expires_in,
    )


@router.get("/profile")
async def get_profile(
    user_id: UUID = Depends(current_user_id),
    session: AsyncSession = Depends(db_session),
) -> ProfileResponse:
    profile = await session.get(UserProfile, user_id)
    if profile is None:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile_response(profile)


@router.put("/profile")
async def update_profile(
    body: ProfileUpdateRequest,
    user_id: UUID = Depends(current_user_id),
    session: AsyncSession = Depends(db_session),
) -> ProfileResponse:
    profile = await session.get(UserProfile, user_id)
    if profile is None:
        raise HTTPException(status_code=404, detail="Profile not found")
    if body.goal is not None:
        profile.goal = API_TO_GOAL.get(body.goal, UserGoal.perform_more)
    if body.training_days_per_week is not None:
        profile.training_days_per_week = body.training_days_per_week
    if body.target_sleep_hours is not None:
        profile.target_sleep_hours = Decimal(str(body.target_sleep_hours))
    if body.desired_wake_time is not None:
        profile.desired_wake_time = _parse_time(body.desired_wake_time)
    if body.locale is not None:
        profile.locale = LocaleCode(body.locale)
    if body.country is not None:
        profile.country = body.country
    profile.updated_at = datetime.now(UTC)
    await session.commit()
    await session.refresh(profile)
    return profile_response(profile)


@router.get("/config/ruleset")
async def get_ruleset(session: AsyncSession = Depends(db_session)) -> dict[str, Any]:
    row = await ensure_active_ruleset(session)
    await session.commit()
    payload = load_ruleset_json()
    return {
        "version": row.version,
        "checksum": row.checksum,
        "ruleset": payload,
    }


@router.post("/sync/push")
async def sync_push(
    body: SyncPushRequest,
    user_id: UUID = Depends(current_user_id),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    result = await apply_push(session, user_id, body.model_dump())
    return result


@router.get("/sync/pull")
async def sync_pull(
    since: str | None = None,
    user_id: UUID = Depends(current_user_id),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    since_dt = datetime.fromisoformat(since.replace("Z", "+00:00")) if since else None
    return await pull_changes(session, user_id, since_dt)


@router.get("/recovery/scores")
async def recovery_scores(
    date_from: date,
    date_to: date,
    user_id: UUID = Depends(current_user_id),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    rows = (
        await session.scalars(
            select(RecoveryScore).where(
                RecoveryScore.user_id == user_id,
                RecoveryScore.date >= date_from,
                RecoveryScore.date <= date_to,
            )
        )
    ).all()
    return {
        "scores": [
            {
                "date": r.date.isoformat(),
                "value": r.value,
                "band": r.band.value,
                "confidence": r.confidence.value,
                "factors": r.factors,
                "ruleset_version": r.ruleset_version,
            }
            for r in rows
        ]
    }


@router.delete("/account")
async def delete_account(
    user_id: UUID = Depends(current_user_id),
    session: AsyncSession = Depends(db_session),
) -> dict[str, str]:
    await session.execute(delete(User).where(User.id == user_id))
    await session.commit()
    return {"status": "deleted"}


@router.get("/notifications/preferences")
async def get_notification_prefs(
    user_id: UUID = Depends(current_user_id),
    session: AsyncSession = Depends(db_session),
) -> NotificationPrefsResponse:
    prefs = await session.get(NotificationPreferences, user_id)
    if prefs is None:
        raise HTTPException(status_code=404, detail="Preferences not found")
    return notification_prefs_response(prefs)


@router.put("/notifications/preferences")
async def update_notification_prefs(
    body: NotificationPrefsUpdate,
    user_id: UUID = Depends(current_user_id),
    session: AsyncSession = Depends(db_session),
) -> NotificationPrefsResponse:
    prefs = await session.get(NotificationPreferences, user_id)
    if prefs is None:
        raise HTTPException(status_code=404, detail="Preferences not found")
    if body.checkin_reminder_enabled is not None:
        prefs.checkin_reminder_enabled = body.checkin_reminder_enabled
    if body.checkin_reminder_time is not None:
        prefs.checkin_reminder_time = _parse_time(body.checkin_reminder_time)
    if body.band_alerts_enabled is not None:
        prefs.band_alerts_enabled = body.band_alerts_enabled
    if body.bedtime_reminder_enabled is not None:
        prefs.bedtime_reminder_enabled = body.bedtime_reminder_enabled
    if body.bedtime_reminder_time is not None:
        prefs.bedtime_reminder_time = _parse_time(body.bedtime_reminder_time)
    if body.wake_reminder_enabled is not None:
        prefs.wake_reminder_enabled = body.wake_reminder_enabled
    if body.wake_reminder_time is not None:
        prefs.wake_reminder_time = _parse_time(body.wake_reminder_time)
    if body.night_mode_auto_enabled is not None:
        prefs.night_mode_auto_enabled = body.night_mode_auto_enabled
    if body.timezone is not None:
        prefs.timezone = body.timezone
    prefs.updated_at = datetime.now(UTC)
    if body.expo_token:
        session.add(
            PushToken(user_id=user_id, expo_token=body.expo_token, platform=PushPlatform.android)
        )
    if prefs.checkin_reminder_enabled:
        await schedule_checkin_reminder(session, user_id, prefs)
    if prefs.bedtime_reminder_enabled and prefs.bedtime_reminder_time is not None:
        await schedule_bedtime_reminder(session, user_id, prefs)
    if prefs.wake_reminder_enabled and prefs.wake_reminder_time is not None:
        await schedule_wake_reminder(session, user_id, prefs)
    await session.commit()
    await session.refresh(prefs)
    return notification_prefs_response(prefs)


@router.post("/internal/run-reminders")
async def run_reminders(
    session: AsyncSession = Depends(db_session),
    x_cron_secret: str | None = Header(default=None, alias="X-Cron-Secret"),
) -> dict[str, Any]:
    """Process due reminder/band-alert jobs (Steps 63–64). Requires cron secret outside dev."""
    settings = get_settings()
    if settings.environment != "development":
        if not settings.cron_secret or x_cron_secret != settings.cron_secret:
            raise HTTPException(status_code=401, detail="Unauthorized")
    result = await process_due_notifications(session)
    return {"processed": result["processed"], "delivery_count": len(result.get("deliveries", []))}


class CoachSendRequest(BaseModel):
    content: str = Field(min_length=1, max_length=2000)
    locale: str = "es"


@router.get("/coach/messages")
async def get_coach_messages(
    user_id: UUID = Depends(current_user_id),
    session: AsyncSession = Depends(db_session),
    locale: str = "es",
) -> dict[str, Any]:
    return await coach_service.list_messages(session, user_id, locale)


@router.post("/coach/messages")
async def post_coach_message(
    body: CoachSendRequest,
    user_id: UUID = Depends(current_user_id),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    if not check_coach_rate(user_id):
        raise HTTPException(status_code=429, detail="Too many coach requests")
    try:
        return await coach_service.send_message(session, user_id, body.content, body.locale)
    except CoachCapError as exc:
        raise map_app_error(exc) from exc
