from datetime import UTC, date, datetime
from typing import Any
from uuid import UUID

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import (
    active_user_id,
    auth_service,
    db_session,
    map_app_error,
)
from app.config import get_settings
from app.db.models import (
    LocaleCode,
    NotificationPreferences,
    PushPlatform,
    PushToken,
    RecoveryScore,
)
from app.modules.account.router import router as account_router
from app.modules.account.service import purge_expired
from app.modules.auth.service import AuthService
from app.modules.coach.rate_limit import check_auth_rate, check_coach_rate, check_verify_rate
from app.modules.coach.service import CoachCapError, coach_service
from app.modules.config.router import router as config_router
from app.modules.food_setup.router import router as food_setup_router
from app.modules.inventory.router import router as inventory_router
from app.modules.logs.sync_service import apply_push, pull_changes
from app.modules.notifications.scheduler import process_due_notifications, schedule_checkin_reminder
from app.modules.onboarding.router import router as onboarding_router
from app.modules.onboarding.service import load_context
from app.modules.plan_reviews.router import router as plan_reviews_router
from app.modules.profile.router import router as profile_router
from app.modules.proposals.router import router as proposals_router
from app.modules.recovery.recompute import ensure_active_ruleset, load_ruleset_json
from app.modules.screening.router import router as screening_router
from app.modules.setup.router import router as setup_router
from app.shared.errors import AppError, RateLimitedError

router = APIRouter(prefix="/api/v1")
router.include_router(onboarding_router)
router.include_router(setup_router)
router.include_router(food_setup_router)
router.include_router(inventory_router)
router.include_router(screening_router)
router.include_router(profile_router)
router.include_router(proposals_router)
router.include_router(plan_reviews_router)
router.include_router(account_router)
router.include_router(config_router)


class RegisterRequest(BaseModel):
    identifier: str
    # Language of the code email; app versions that don't send it get Spanish.
    locale: LocaleCode = LocaleCode.es


class VerifyRequest(BaseModel):
    identifier: str
    code: str
    # Accepted for one-release compatibility; ignored (TRD §7.2).
    consent_version: str | None = None
    purpose: str | None = None


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    expires_in: int
    token_type: str = "bearer"


class VerifyResponse(TokenResponse):
    account_state: str
    onboarding_step: int


class SyncPushRequest(BaseModel):
    sleep_logs: list[dict[str, Any]] = Field(default_factory=list)
    workout_logs: list[dict[str, Any]] = Field(default_factory=list)
    daily_checkins: list[dict[str, Any]] = Field(default_factory=list)
    nutrition_checkins: list[dict[str, Any]] = Field(default_factory=list)
    body_weight_logs: list[dict[str, Any]] = Field(default_factory=list)
    training_plans: list[dict[str, Any]] = Field(default_factory=list)
    plan_sessions: list[dict[str, Any]] = Field(default_factory=list)
    exercise_logs: list[dict[str, Any]] = Field(default_factory=list)
    pain_areas: list[dict[str, Any]] = Field(default_factory=list)
    walk_logs: list[dict[str, Any]] = Field(default_factory=list)
    complementary_logs: list[dict[str, Any]] = Field(default_factory=list)
    rest_logs: list[dict[str, Any]] = Field(default_factory=list)


class NotificationPrefsResponse(BaseModel):
    checkin_reminder_enabled: bool
    checkin_reminder_time: str
    band_alerts_enabled: bool
    session_reminder_enabled: bool
    food_reminder_enabled: bool
    proposal_ready_enabled: bool
    red_band_alert_enabled: bool
    green_band_alert_enabled: bool
    timezone: str


class NotificationPrefsUpdate(BaseModel):
    checkin_reminder_enabled: bool | None = None
    checkin_reminder_time: str | None = None
    band_alerts_enabled: bool | None = None
    session_reminder_enabled: bool | None = None
    food_reminder_enabled: bool | None = None
    proposal_ready_enabled: bool | None = None
    red_band_alert_enabled: bool | None = None
    green_band_alert_enabled: bool | None = None
    timezone: str | None = None
    expo_token: str | None = None


def _notification_prefs_response(prefs: NotificationPreferences) -> NotificationPrefsResponse:
    return NotificationPrefsResponse(
        checkin_reminder_enabled=prefs.checkin_reminder_enabled,
        checkin_reminder_time=prefs.checkin_reminder_time.strftime("%H:%M"),
        band_alerts_enabled=prefs.band_alerts_enabled,
        session_reminder_enabled=prefs.session_reminder_enabled,
        food_reminder_enabled=prefs.food_reminder_enabled,
        proposal_ready_enabled=prefs.proposal_ready_enabled,
        red_band_alert_enabled=prefs.red_band_alert_enabled,
        green_band_alert_enabled=prefs.green_band_alert_enabled,
        timezone=prefs.timezone,
    )


async def _start_auth(
    session: AsyncSession, auth: AuthService, body: RegisterRequest
) -> dict[str, str]:
    is_development = get_settings().is_development
    # Development sends no email, and E2E flows log in repeatedly with one address.
    if not is_development and not check_auth_rate(body.identifier):
        raise RateLimitedError("Too many auth attempts")
    code = await auth.start(session, body.identifier, body.locale)
    payload: dict[str, str] = {"status": "code_sent"}
    if is_development:
        payload["dev_code"] = code
    return payload


@router.post("/auth/start", status_code=202)
async def start_auth(
    body: RegisterRequest,
    session: AsyncSession = Depends(db_session),
    auth: AuthService = Depends(auth_service),
) -> dict[str, str]:
    return await _start_auth(session, auth, body)


@router.post("/auth/register", status_code=202, deprecated=True)
async def register(
    body: RegisterRequest,
    session: AsyncSession = Depends(db_session),
    auth: AuthService = Depends(auth_service),
) -> dict[str, str]:
    return await _start_auth(session, auth, body)


@router.post("/auth/login", status_code=202, deprecated=True)
async def login(
    body: RegisterRequest,
    session: AsyncSession = Depends(db_session),
    auth: AuthService = Depends(auth_service),
) -> dict[str, str]:
    return await _start_auth(session, auth, body)


@router.post("/auth/verify")
async def verify(
    body: VerifyRequest,
    session: AsyncSession = Depends(db_session),
    auth: AuthService = Depends(auth_service),
) -> VerifyResponse:
    if not check_verify_rate(body.identifier):
        raise RateLimitedError("Too many verification attempts")
    tokens = await auth.verify_code(session, body.identifier, body.code)
    ctx = await load_context(session, tokens.user_id)
    if ctx is None:
        raise HTTPException(
            status_code=401, detail={"code": "unauthorized", "message": "Account no longer exists"}
        )
    return VerifyResponse(
        access_token=tokens.access_token,
        refresh_token=tokens.refresh_token,
        expires_in=tokens.expires_in,
        account_state=ctx.account_state,
        onboarding_step=ctx.profile.onboarding_step,
    )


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
    user_id: UUID = Depends(active_user_id),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    result = await apply_push(session, user_id, body.model_dump())
    return result


@router.get("/sync/pull")
async def sync_pull(
    since: str | None = None,
    user_id: UUID = Depends(active_user_id),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    since_dt = datetime.fromisoformat(since.replace("Z", "+00:00")) if since else None
    return await pull_changes(session, user_id, since_dt)


@router.get("/recovery/scores")
async def recovery_scores(
    date_from: date,
    date_to: date,
    user_id: UUID = Depends(active_user_id),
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


@router.get("/notifications/preferences")
async def get_notification_prefs(
    user_id: UUID = Depends(active_user_id),
    session: AsyncSession = Depends(db_session),
) -> NotificationPrefsResponse:
    prefs = await session.get(NotificationPreferences, user_id)
    if prefs is None:
        raise HTTPException(status_code=404, detail="Preferences not found")
    return _notification_prefs_response(prefs)


@router.put("/notifications/preferences")
async def update_notification_prefs(
    body: NotificationPrefsUpdate,
    user_id: UUID = Depends(active_user_id),
    session: AsyncSession = Depends(db_session),
) -> NotificationPrefsResponse:
    prefs = await session.get(NotificationPreferences, user_id)
    if prefs is None:
        raise HTTPException(status_code=404, detail="Preferences not found")
    if body.checkin_reminder_enabled is not None:
        prefs.checkin_reminder_enabled = body.checkin_reminder_enabled
    if body.checkin_reminder_time is not None:
        hour, minute = body.checkin_reminder_time.split(":")
        prefs.checkin_reminder_time = datetime.strptime(f"{hour}:{minute}", "%H:%M").time()
    if body.band_alerts_enabled is not None:
        prefs.band_alerts_enabled = body.band_alerts_enabled
    if body.session_reminder_enabled is not None:
        prefs.session_reminder_enabled = body.session_reminder_enabled
    if body.food_reminder_enabled is not None:
        prefs.food_reminder_enabled = body.food_reminder_enabled
    if body.proposal_ready_enabled is not None:
        prefs.proposal_ready_enabled = body.proposal_ready_enabled
    if body.red_band_alert_enabled is not None:
        prefs.red_band_alert_enabled = body.red_band_alert_enabled
    if body.green_band_alert_enabled is not None:
        prefs.green_band_alert_enabled = body.green_band_alert_enabled
    if body.timezone is not None:
        prefs.timezone = body.timezone
    prefs.updated_at = datetime.now(UTC)
    if body.expo_token:
        session.add(
            PushToken(user_id=user_id, expo_token=body.expo_token, platform=PushPlatform.android)
        )
    if prefs.checkin_reminder_enabled:
        await schedule_checkin_reminder(session, user_id, prefs)
    await session.commit()
    await session.refresh(prefs)
    return _notification_prefs_response(prefs)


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
    purged = await purge_expired(session)
    await session.commit()
    return {
        "processed": result["processed"],
        "delivery_count": len(result.get("deliveries", [])),
        "purged": purged,
    }


class CoachSendRequest(BaseModel):
    content: str = Field(min_length=1, max_length=2000)
    locale: str = "es"


@router.get("/coach/messages")
async def get_coach_messages(
    user_id: UUID = Depends(active_user_id),
    session: AsyncSession = Depends(db_session),
    locale: str = "es",
) -> dict[str, Any]:
    return await coach_service.list_messages(session, user_id, locale)


@router.post("/coach/messages")
async def post_coach_message(
    body: CoachSendRequest,
    user_id: UUID = Depends(active_user_id),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    if not check_coach_rate(user_id):
        raise RateLimitedError("Too many coach requests")
    try:
        return await coach_service.send_message(session, user_id, body.content, body.locale)
    except CoachCapError as exc:
        raise map_app_error(exc) from exc
