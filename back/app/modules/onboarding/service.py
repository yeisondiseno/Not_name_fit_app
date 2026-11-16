"""Onboarding use cases: state, consent, per-screen answers, completion (TRD §7.3)."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Any
from uuid import UUID

from sqlalchemy import select, text
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.db.models import (
    BiologicalSex,
    Consent,
    ConsentType,
    HealthScreening,
    LocaleCode,
    RecurringActivity,
    UnitSystem,
    User,
    UserProfile,
    UserStatus,
)
from app.modules.account.service import block_account
from app.modules.config.flags import get_flags
from app.modules.onboarding.domain.age_gate_v3 import birth_year_from_date, is_minor_on_server_utc
from app.modules.onboarding.domain.regions import normalize_device_region
from app.modules.onboarding.domain.state import (
    FLOW_VERSION,
    PATCHABLE_SCREENS,
    SCREEN_ABOUT_YOU,
    SCREEN_BODY,
    SCREEN_CONSENT,
    SCREEN_GOAL,
    SCREEN_HEALTH_CHECK,
    SCREEN_REVEAL,
    SCREEN_SLEEP,
    SCREEN_WEEK,
    V3_COMPLETE_STEP,
    AccountState,
    advance_step,
    derive_account_state,
    effective_screening_status,
    flow_version_for_variant,
    is_under_age,
    is_v3_flow,
    screens_for,
    variant_for_flag,
)
from app.modules.onboarding.domain.v3_profile import apply_about_you_v3
from app.modules.onboarding.schemas import (
    SCREEN_VALUE_MODELS,
    SCREEN_VALUE_MODELS_V3,
    AboutYouV3Values,
    ConsentRequest,
    OnboardingCompleteRequest,
    OnboardingPatchRequest,
    WeekValues,
    parse_model,
)
from app.modules.units.domain.units import Quantity
from app.modules.plan.service import create_initial_plan
from app.modules.profile.service import (
    active_activities,
    apply_profile_values,
    build_profile_v2,
    replace_activities,
)
from app.modules.screening.service import get_current_screening
from app.shared.errors import ConflictError, UnprocessableError


@dataclass(slots=True)
class UserContext:
    user: User
    profile: UserProfile
    screening: HealthScreening | None

    @property
    def user_id(self) -> UUID:
        return self.user.id

    @property
    def effective_status(self) -> str | None:
        if self.screening is None:
            return None
        return effective_screening_status(
            self.screening.status.value, self.screening.clearance_confirmed_at
        )

    @property
    def account_state(self) -> AccountState:
        return derive_account_state(
            blocked_at=self.profile.blocked_at,
            onboarding_completed_at=self.profile.onboarding_completed_at,
            screening_status=self.screening.status.value if self.screening else None,
            clearance_confirmed_at=(
                self.screening.clearance_confirmed_at if self.screening else None
            ),
        )


async def load_context(session: AsyncSession, user_id: UUID) -> UserContext | None:
    """None when the user row is gone or marked deleted (token must be rejected)."""
    user = await session.get(User, user_id)
    if user is None or user.deleted_at is not None or user.status == UserStatus.deleted:
        return None
    profile = await session.get(UserProfile, user_id)
    if profile is None:
        profile = UserProfile(user_id=user_id)
        session.add(profile)
        await session.flush()
        await session.refresh(profile)
    screening = await get_current_screening(session, user_id)
    return UserContext(user=user, profile=profile, screening=screening)


async def reload_context(session: AsyncSession, ctx: UserContext) -> UserContext:
    await session.refresh(ctx.profile)
    ctx.screening = await get_current_screening(session, ctx.user_id)
    return ctx


def _variant(ctx: UserContext) -> str:
    profile = ctx.profile
    if profile.age_confirmed_at is None and profile.onboarding_completed_at is None:
        return variant_for_flag(
            get_flags()["onboarding_body_sleep"],
            v3_minimal=get_flags()["v3_onboarding_minimal"],
        )
    return profile.onboarding_variant


def _setup_block(profile: UserProfile) -> dict[str, Any]:
    def block(step: int, completed: datetime | None) -> dict[str, Any]:
        return {
            "step": step,
            "completed_at": completed.isoformat() if completed else None,
        }

    return {
        "training": block(profile.training_setup_step, profile.training_setup_completed_at),
        "food": block(profile.food_setup_step, profile.food_setup_completed_at),
        "sleep": block(profile.sleep_setup_step, profile.sleep_setup_completed_at),
    }


def _shared_flags(ctx: UserContext, profile: UserProfile) -> dict[str, bool]:
    from app.modules.setup.service import shared_goal_set

    return {
        "health_check_answered": ctx.screening is not None,
        "goal_set": shared_goal_set(profile),
    }


async def _latest_consent(session: AsyncSession, user_id: UUID) -> Consent | None:
    row: Consent | None = await session.scalar(
        select(Consent)
        .where(
            Consent.user_id == user_id,
            Consent.type == ConsentType.health_data,
            Consent.revoked_at.is_(None),
        )
        .order_by(Consent.granted_at.desc())
        .limit(1)
    )
    return row


async def onboarding_state(session: AsyncSession, ctx: UserContext) -> dict[str, Any]:
    profile = ctx.profile
    variant = _variant(ctx)
    consent = await _latest_consent(session, ctx.user_id)
    completed = profile.onboarding_completed_at
    payload: dict[str, Any] = {
        "account_state": ctx.account_state,
        "analytics_id": str(ctx.user.analytics_id),
        "onboarding": {
            "flow_version": flow_version_for_variant(variant),
            "variant": variant,
            "step": profile.onboarding_step,
            "screens": list(screens_for(variant)),
            "completed_at": completed.isoformat() if completed else None,
        },
        "consent": {
            "accepted": consent is not None and profile.age_confirmed_at is not None,
            "policy_version": consent.version if consent else None,
            "age_confirmed": profile.age_confirmed_at is not None,
        },
        "screening": (
            {"status": ctx.screening.status.value, "effective_status": ctx.effective_status}
            if ctx.screening is not None
            else None
        ),
        "profile": (await build_profile_v2(session, profile)).model_dump(),
        "server_time": datetime.now(UTC).isoformat(),
    }
    if is_v3_flow(variant):
        payload["setup"] = _setup_block(profile)
        payload["shared"] = _shared_flags(ctx, profile)
    return payload


def _ensure_not_completed(profile: UserProfile) -> None:
    if profile.onboarding_completed_at is not None:
        raise ConflictError(
            "Onboarding already completed; edit through /profile",
            code="onboarding_already_completed",
        )


async def record_consent(session: AsyncSession, ctx: UserContext, body: ConsentRequest) -> None:
    profile = ctx.profile
    _ensure_not_completed(profile)
    now = datetime.now(UTC)

    if not body.age_confirmed:
        await block_account(session, profile, now)
        await session.commit()
        return

    if body.policy_version not in get_settings().accepted_policy_versions:
        raise UnprocessableError(
            "Policy version is not accepted",
            code="policy_version_outdated",
            fields=["policy_version"],
        )
    for consent_type in (ConsentType.health_data, ConsentType.privacy):
        stmt = (
            insert(Consent)
            .values(
                user_id=ctx.user_id,
                type=consent_type,
                version=body.policy_version,
                policy_locale=LocaleCode(body.policy_locale),
            )
            .on_conflict_do_nothing(
                index_elements=["user_id", "type", "version"],
                index_where=text("revoked_at IS NULL"),
            )
        )
        await session.execute(stmt)

    if profile.age_confirmed_at is None:
        profile.age_confirmed_at = now
        profile.onboarding_variant = variant_for_flag(
            get_flags()["onboarding_body_sleep"],
            v3_minimal=get_flags()["v3_onboarding_minimal"],
        )
    profile.onboarding_step = max(profile.onboarding_step, SCREEN_ABOUT_YOU)
    profile.updated_at = now
    await session.commit()


async def patch_screen(
    session: AsyncSession, ctx: UserContext, body: OnboardingPatchRequest
) -> None:
    profile = ctx.profile
    _ensure_not_completed(profile)
    if profile.age_confirmed_at is None:
        raise ConflictError("Consent is required first", code="consent_required")
    screen = body.screen
    if screen not in PATCHABLE_SCREENS:
        raise UnprocessableError("Screen is not written with PATCH", fields=["screen"])
    screens = screens_for(profile.onboarding_variant)
    if screen not in screens:
        raise UnprocessableError(
            "Screen is not enabled for this variant", code="screen_not_enabled", fields=["screen"]
        )
    if screen > profile.onboarding_step:
        raise ConflictError("Answer the earlier screens first", code="step_out_of_order")

    now = datetime.now(UTC)
    variant = profile.onboarding_variant

    if is_v3_flow(variant):
        await _patch_screen_v3(session, ctx, body, screen, now)
        return

    if screen >= SCREEN_BODY and ctx.screening is None:
        raise ConflictError("Health check is required first", code="screening_required")

    values = parse_model(SCREEN_VALUE_MODELS[screen], body.values)

    if screen == SCREEN_ABOUT_YOU:
        birth_year = values.model_dump()["birth_year"]
        if is_under_age(birth_year, now.year):
            await block_account(session, profile, now)
            await session.commit()
            return

    if isinstance(values, WeekValues):
        if values.days_per_week != profile.training_days_per_week:
            profile.training_weekdays = None
        apply_profile_values(
            profile,
            {
                "days_per_week": values.days_per_week,
                "session_minutes": values.session_minutes,
                "equipment": values.equipment.value,
            },
        )
        await replace_activities(
            session, ctx.user_id, values.recurring_activities, body.client_updated_at
        )
    else:
        apply_profile_values(profile, values.model_dump(mode="json"))

    profile.onboarding_step = advance_step(profile.onboarding_step, screen, screens)
    await session.commit()


def _missing_screens(ctx: UserContext) -> list[str]:
    profile = ctx.profile
    step = profile.onboarding_step
    answered: dict[int, bool] = {
        SCREEN_CONSENT: profile.age_confirmed_at is not None,
        SCREEN_ABOUT_YOU: step > SCREEN_ABOUT_YOU and profile.birth_year is not None,
        SCREEN_HEALTH_CHECK: ctx.screening is not None,
        SCREEN_BODY: step > SCREEN_BODY
        and profile.weight_kg is not None
        and profile.height_cm is not None,
        SCREEN_GOAL: step > SCREEN_GOAL and profile.training_experience is not None,
        SCREEN_WEEK: step > SCREEN_WEEK
        and profile.session_minutes is not None
        and profile.equipment is not None,
        SCREEN_SLEEP: step > SCREEN_SLEEP,
    }
    return [
        f"screen_{s}"
        for s in screens_for(profile.onboarding_variant)
        if s != SCREEN_REVEAL and not answered[s]
    ]


async def _patch_screen_v3(
    session: AsyncSession,
    ctx: UserContext,
    body: OnboardingPatchRequest,
    screen: int,
    now: datetime,
) -> None:
    profile = ctx.profile
    if screen not in SCREEN_VALUE_MODELS_V3:
        raise UnprocessableError("Screen is not written with PATCH", fields=["screen"])
    if screen != SCREEN_ABOUT_YOU:
        raise UnprocessableError("Screen is not enabled for v3 onboarding", fields=["screen"])
    if not get_flags()["sex_prefer_not_to_say"] and body.values.get("sex") == "prefer_not_to_say":
        raise UnprocessableError("Invalid values", fields=["sex"])
    values = parse_model(AboutYouV3Values, body.values)
    server_today = now.date()
    if is_minor_on_server_utc(values.birth_date, server_today):
        await block_account(session, profile, now)
        await session.commit()
        return

    sex_map = {"female": BiologicalSex.female, "male": BiologicalSex.male}
    country, region_source = normalize_device_region(values.device_region)
    apply_about_you_v3(
        profile,
        birth_year=birth_year_from_date(values.birth_date),
        sex_db=sex_map[values.sex],
        unit_system=UnitSystem(values.unit_system),
        weight=Quantity(values.weight.value, values.weight.unit),
        height=Quantity(values.height.value, values.height.unit),
        country=country,
        region_source=region_source,
        age_confirmed_at=now,
    )
    profile.onboarding_step = V3_COMPLETE_STEP
    profile.onboarding_completed_at = now
    profile.updated_at = now
    await session.commit()


async def complete_onboarding(
    session: AsyncSession, ctx: UserContext, body: OnboardingCompleteRequest
) -> None:
    profile = ctx.profile
    if is_v3_flow(profile.onboarding_variant):
        return
    if profile.onboarding_completed_at is not None:
        return
    missing = _missing_screens(ctx)
    if missing:
        raise ConflictError(
            "Onboarding is incomplete", code="onboarding_incomplete", missing=missing
        )

    weekdays = body.training_weekdays
    cleared = ctx.effective_status == "cleared"
    if weekdays is None and cleared:
        raise UnprocessableError(
            "Pick your training weekdays",
            code="weekdays_count_mismatch",
            fields=["training_weekdays"],
        )
    if weekdays is not None:
        if len(weekdays) != profile.training_days_per_week:
            raise UnprocessableError(
                "Number of weekdays must equal days per week",
                code="weekdays_count_mismatch",
                fields=["training_weekdays"],
            )
        profile.training_weekdays = sorted(weekdays)

    now = datetime.now(UTC)
    profile.onboarding_completed_at = now
    profile.updated_at = now

    if get_flags()["slice_b_guided_plan"] and cleared:
        await _create_first_plan(session, ctx, body, now)

    await session.commit()


async def _create_first_plan(
    session: AsyncSession,
    ctx: UserContext,
    body: OnboardingCompleteRequest,
    now: datetime,
) -> None:
    profile = ctx.profile
    activities: list[RecurringActivity] = await active_activities(session, ctx.user_id)
    activity_id_by_kind = {row.kind.value: row.id for row in activities}
    inputs = {
        "goal": profile.goal.value,
        "training_status": (
            profile.training_experience.value if profile.training_experience else "novice"
        ),
        "days_per_week": profile.training_days_per_week,
        "session_minutes": profile.session_minutes or 60,
        "equipment": profile.equipment.value if profile.equipment else "full_gym",
        "training_weekdays": list(profile.training_weekdays or []),
        "recurring_activities": [
            {
                "kind": row.kind.value,
                "weekdays": list(row.weekdays),
                "minutes": row.minutes,
                "effort": row.effort.value,
                "id": str(row.id),
            }
            for row in activities
        ],
        "effective_screening_status": "cleared",
    }
    await create_initial_plan(
        session,
        user_id=ctx.user_id,
        inputs=inputs,
        plan_client_id=body.plan_client_id,
        activity_id_by_kind=activity_id_by_kind,
        now=now,
    )
