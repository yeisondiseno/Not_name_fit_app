"""Block setup use cases — Training block (TRD §7.14)."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import (
    EquipmentInventory,
    PlanStatus,
    RecurringActivity,
    TrainingExperience,
    TrainingPlace,
    TrainingPlan,
    UserGoal,
    UserProfile,
)
from app.modules.config.flags import get_flags
from app.modules.inventory.domain.documents import empty_home_items
from app.modules.inventory.domain.feasibility import inventory_feasibility
from app.modules.onboarding.domain.limits import (
    DAYS_PER_WEEK_MIN,
    GOAL_OPTIONS,
    SESSION_MINUTES_OPTIONS,
    TRAINING_EXPERIENCE_OPTIONS,
    WEEKDAY_MAX,
    WEEKDAY_MIN,
)
from app.modules.onboarding.domain.state import (
    SCREEN_GOAL,
    effective_screening_status,
    is_v3_flow,
    profile_onboarding_variant,
)
from app.modules.onboarding.service import UserContext, reload_context
from app.modules.pain.sync import upsert_pain_area
from app.modules.plan.domain.hash import sha256_canonical
from app.modules.plan.service import create_initial_plan, current_screening
from app.modules.profile.service import active_activities
from app.modules.setup.domain.equipment_mirror import mirror_from_inventory
from app.modules.setup.domain.steps import (
    DAYS_PER_WEEK_MAX_V3_TEST,
    TRAINING_SCREENING_GATE_STEP,
    TRAINING_STEP_ACTIVITY,
    TRAINING_STEP_DAYS,
    TRAINING_STEP_DONE,
    TRAINING_STEP_EXPERIENCE,
    TRAINING_STEP_GOAL,
    TRAINING_STEP_INVENTORY,
    TRAINING_STEP_PAIN,
    TRAINING_STEP_PLACE,
    TRAINING_STEP_REVEAL,
)
from app.modules.setup.schemas import SetupBlock, TrainingCompleteRequest
from app.shared.errors import ConflictError, NotFoundError, UnprocessableError


def shared_goal_set(profile: UserProfile) -> bool:
    if profile.training_setup_step >= TRAINING_STEP_EXPERIENCE:
        return True
    if profile.food_setup_step >= 2:
        return True
    if not is_v3_flow(profile_onboarding_variant(profile)) and profile.onboarding_step > SCREEN_GOAL:
        return True
    return False


def advance_training_step(profile: UserProfile, step: int) -> None:
    next_step = step + 1
    if step == TRAINING_STEP_PLACE and profile.training_place == TrainingPlace.gym:
        next_step = TRAINING_STEP_REVEAL
    elif step == TRAINING_STEP_PLACE and profile.training_place == TrainingPlace.home:
        next_step = TRAINING_STEP_INVENTORY
    profile.training_setup_step = max(profile.training_setup_step, next_step)


def _ensure_onboarding_complete(profile: UserProfile) -> None:
    if profile.onboarding_completed_at is None:
        raise ConflictError("Finish onboarding first", code="onboarding_incomplete")
    if profile.blocked_at is not None:
        raise ConflictError("Account is blocked", code="blocked")


def _ensure_screening_for_step(ctx: UserContext, step: int) -> None:
    if step >= TRAINING_SCREENING_GATE_STEP and ctx.screening is None:
        raise ConflictError("Health check is required first", code="screening_required")


def _reject_unknown_keys(values: dict[str, Any], allowed: frozenset[str]) -> None:
    extra = set(values) - allowed
    if extra:
        raise UnprocessableError("Unknown values", fields=sorted(extra))


async def patch_training_setup(
    session: AsyncSession,
    ctx: UserContext,
    *,
    step: int,
    values: dict[str, Any],
    client_updated_at: datetime,
) -> dict[str, Any]:
    profile = ctx.profile
    _ensure_onboarding_complete(profile)
    if step > profile.training_setup_step:
        raise ConflictError("Complete the earlier steps first", code="step_out_of_order")
    if profile.training_setup_completed_at is not None:
        return _training_block(profile)

    _ensure_screening_for_step(ctx, step)
    now = datetime.now(UTC)

    if step == TRAINING_STEP_GOAL:
        _reject_unknown_keys(values, frozenset({"goal"}))
        goal = values.get("goal")
        if goal not in GOAL_OPTIONS:
            raise UnprocessableError("Invalid goal", fields=["goal"])
        profile.goal = UserGoal(goal)
    elif step == TRAINING_STEP_EXPERIENCE:
        _reject_unknown_keys(values, frozenset({"training_experience"}))
        exp = values.get("training_experience")
        if exp not in TRAINING_EXPERIENCE_OPTIONS:
            raise UnprocessableError("Invalid training experience", fields=["training_experience"])
        profile.training_experience = TrainingExperience(exp)
    elif step == TRAINING_STEP_DAYS:
        _reject_unknown_keys(values, frozenset({"days_per_week", "session_minutes"}))
        days = values.get("days_per_week")
        minutes = values.get("session_minutes")
        max_days = DAYS_PER_WEEK_MAX_V3_TEST if get_flags()["v3_training_setup"] else 6
        if not isinstance(days, int) or days < DAYS_PER_WEEK_MIN or days > max_days:
            raise UnprocessableError(
                "Days not offered in this build",
                code="days_not_offered",
                fields=["days_per_week"],
            )
        if minutes not in SESSION_MINUTES_OPTIONS:
            raise UnprocessableError("Invalid session minutes", fields=["session_minutes"])
        if days != profile.training_days_per_week:
            profile.training_weekdays = None
        profile.training_days_per_week = days
        profile.session_minutes = minutes
    elif step == TRAINING_STEP_PAIN:
        _reject_unknown_keys(values, frozenset({"has_pain", "pain_areas"}))
        has_pain = values.get("has_pain")
        if not isinstance(has_pain, bool):
            raise UnprocessableError("Invalid pain flag", fields=["has_pain"])
        if has_pain:
            areas = values.get("pain_areas") or []
            if not isinstance(areas, list):
                raise UnprocessableError("Invalid pain areas", fields=["pain_areas"])
            for item in areas:
                if not isinstance(item, dict):
                    raise UnprocessableError("Invalid pain areas", fields=["pain_areas"])
                await upsert_pain_area(
                    session,
                    ctx.user_id,
                    {
                        "client_id": str(item.get("client_id")),
                        "area": item.get("area"),
                        "reported_on": client_updated_at.date().isoformat(),
                        "updated_at": client_updated_at.isoformat(),
                    },
                    incoming_updated=client_updated_at,
                    client_id=UUID(str(item["client_id"])),
                )
    elif step == TRAINING_STEP_ACTIVITY:
        _reject_unknown_keys(values, frozenset({"done"}))
        if values.get("done") is not True:
            raise UnprocessableError("Expected done=true", fields=["done"])
    elif step == TRAINING_STEP_PLACE:
        _reject_unknown_keys(values, frozenset({"training_place"}))
        place = values.get("training_place")
        if place not in ("gym", "home"):
            raise UnprocessableError("Invalid training place", fields=["training_place"])
        profile.training_place = TrainingPlace(place)
    elif step == TRAINING_STEP_INVENTORY:
        _reject_unknown_keys(values, frozenset({"done"}))
        if values.get("done") is not True:
            raise UnprocessableError("Expected done=true", fields=["done"])
        inv = await session.get(EquipmentInventory, ctx.user_id)
        if profile.training_place == TrainingPlace.home and inv is None:
            raise ConflictError("Home inventory is required", code="inventory_required")
    else:
        raise UnprocessableError("Step is not writable with PATCH", fields=["step"])

    advance_training_step(profile, step)
    profile.updated_at = now
    await session.commit()
    return _training_block(profile)


def _training_block(profile: UserProfile) -> dict[str, Any]:
    return {
        "step": profile.training_setup_step,
        "completed_at": (
            profile.training_setup_completed_at.isoformat()
            if profile.training_setup_completed_at
            else None
        ),
    }


async def patch_setup_block(
    session: AsyncSession,
    ctx: UserContext,
    block: SetupBlock,
    *,
    step: int,
    values: dict[str, Any],
    client_updated_at: datetime,
) -> dict[str, Any]:
    if block == "training":
        if not get_flags()["v3_training_setup"]:
            raise ConflictError("Feature not enabled", code="feature_disabled")
        ctx = await reload_context(session, ctx)
        return await patch_training_setup(
            session, ctx, step=step, values=values, client_updated_at=client_updated_at
        )
    if block == "food":
        if not get_flags()["v3_food_setup"]:
            raise ConflictError("Feature not enabled", code="feature_disabled")
        ctx = await reload_context(session, ctx)
        return await patch_food_setup(
            session, ctx, step=step, values=values, client_updated_at=client_updated_at
        )
    if block == "sleep":
        if not get_flags()["v3_sleep_setup"]:
            raise ConflictError("Feature not enabled", code="feature_disabled")
        ctx = await reload_context(session, ctx)
        return await patch_sleep_setup(
            session, ctx, step=step, values=values, client_updated_at=client_updated_at
        )
    raise UnprocessableError("Block not available yet", fields=["block"])


def _food_block(profile: UserProfile) -> dict[str, Any]:
    return {
        "step": profile.food_setup_step,
        "completed_at": (
            profile.food_setup_completed_at.isoformat()
            if profile.food_setup_completed_at
            else None
        ),
    }


async def patch_food_setup(
    session: AsyncSession,
    ctx: UserContext,
    *,
    step: int,
    values: dict[str, Any],
    client_updated_at: datetime,
) -> dict[str, Any]:
    from app.modules.food_setup.service import load_food_envelope, save_food_envelope
    from app.modules.nutrition.domain.food_branches import (
        derive_food_branches,
        f4_codes_for_storage,
    )
    from app.modules.nutrition.guardrails import apply_food_weight_lock
    from app.modules.onboarding.domain.state import effective_screening_status
    from app.modules.setup.domain.food_steps import (
        FOOD_STEP_DONE,
        FOOD_STEP_F1,
        FOOD_STEP_F2,
        FOOD_STEP_F3,
        FOOD_STEP_F4,
        FOOD_STEP_F5,
        FOOD_STEP_F6,
        FOOD_STEP_GOAL,
        FOOD_STEP_HEALTH,
    )

    profile = ctx.profile
    _ensure_onboarding_complete(profile)
    if step > profile.food_setup_step:
        raise ConflictError("Complete the earlier steps first", code="step_out_of_order")
    now = datetime.now(UTC)

    if step == FOOD_STEP_HEALTH:
        if ctx.screening is None:
            raise ConflictError("Health check is required first", code="screening_required")
        profile.food_setup_step = max(profile.food_setup_step, FOOD_STEP_GOAL)
    elif step == FOOD_STEP_GOAL:
        _reject_unknown_keys(values, frozenset({"goal"}))
        goal = values.get("goal")
        if goal not in GOAL_OPTIONS:
            raise UnprocessableError("Invalid goal", fields=["goal"])
        profile.goal = UserGoal(goal)
        profile.food_setup_step = max(profile.food_setup_step, FOOD_STEP_F1)
    elif step == FOOD_STEP_F1:
        _reject_unknown_keys(values, frozenset({"foods_excluded", "other"}))
        envelope = await load_food_envelope(session, profile.user_id) or {}
        envelope["f1"] = {
            "foods_excluded": list(values.get("foods_excluded") or []),
            "other": bool(values.get("other")),
        }
        await save_food_envelope(session, profile.user_id, envelope, client_updated_at=client_updated_at)
        profile.food_setup_step = max(profile.food_setup_step, step + 1)
    elif step == FOOD_STEP_F2:
        _reject_unknown_keys(values, frozenset({"meals_per_day", "liked_proteins"}))
        meals = values.get("meals_per_day")
        if meals not in (2, 3, 4, 5):
            raise UnprocessableError("Invalid meals_per_day", fields=["meals_per_day"])
        envelope = await load_food_envelope(session, profile.user_id) or {}
        envelope["f2"] = {
            "meals_per_day": meals,
            "liked_proteins": list(values.get("liked_proteins") or []),
        }
        await save_food_envelope(session, profile.user_id, envelope, client_updated_at=client_updated_at)
        profile.food_setup_step = max(profile.food_setup_step, step + 1)
    elif step == FOOD_STEP_F3:
        _reject_unknown_keys(
            values,
            frozenset(
                {
                    "condition_kind",
                    "weight_loss_medication",
                    "bariatric_surgery",
                    "prescribed_diet",
                    "breastfeeding",
                }
            ),
        )
        envelope = await load_food_envelope(session, profile.user_id) or {}
        envelope["f3"] = {
            "condition_kind": list(values.get("condition_kind") or []),
            "weight_loss_medication": bool(values.get("weight_loss_medication")),
            "bariatric_surgery": bool(values.get("bariatric_surgery")),
            "prescribed_diet": bool(values.get("prescribed_diet")),
            "breastfeeding": bool(values.get("breastfeeding")),
        }
        await save_food_envelope(session, profile.user_id, envelope, client_updated_at=client_updated_at)
        profile.food_setup_step = max(profile.food_setup_step, step + 1)
    elif step == FOOD_STEP_F4:
        _reject_unknown_keys(
            values,
            frozenset({"E1", "E2", "E3", "E4", "P1"}),
        )
        f4_stored = f4_codes_for_storage(values)
        envelope = await load_food_envelope(session, profile.user_id) or {}
        envelope["f4_triggers"] = f4_stored
        derived = derive_food_branches(
            f4_stored=f4_stored,
            f3=envelope.get("f3") or {},
            screening_limited=ctx.screening is not None
            and effective_screening_status(
                ctx.screening.status.value,
                ctx.screening.clearance_confirmed_at,
            )
            != "cleared",
            screening_obstetric=ctx.screening is not None and ctx.screening.clearance_kind is not None,
            breastfeeding=bool((envelope.get("f3") or {}).get("breastfeeding")),
        )
        envelope["branches"] = derived["active_branches"]
        envelope["branch_table_version"] = derived["branch_table_version"]
        envelope["lock_sources"] = derived["lock_sources"]
        await save_food_envelope(session, profile.user_id, envelope, client_updated_at=client_updated_at)
        await apply_food_weight_lock(session, profile, lock_sources=derived["lock_sources"], now=now)
        if profile.food_setup_completed_at is None:
            profile.food_setup_completed_at = now
        profile.food_setup_step = max(profile.food_setup_step, FOOD_STEP_F5)
    elif step == FOOD_STEP_F5:
        if profile.weight_tracking_locked_at is not None:
            raise ConflictError("Weight tracking is locked", code="weight_tracking_locked")
        _reject_unknown_keys(values, frozenset({"weight_tracking_enabled"}))
        profile.weight_tracking_enabled = bool(values.get("weight_tracking_enabled"))
        profile.food_setup_step = max(profile.food_setup_step, FOOD_STEP_F6)
    elif step == FOOD_STEP_F6:
        _reject_unknown_keys(values, frozenset({"ack"}))
        if not values.get("ack"):
            raise UnprocessableError("Acknowledgement required", fields=["ack"])
        profile.food_setup_step = max(profile.food_setup_step, FOOD_STEP_DONE)
    else:
        raise UnprocessableError("Unsupported food step", fields=["step"])

    profile.updated_at = now
    await session.commit()
    return _food_block(profile)


def sleep_schedule_fields(profile: UserProfile) -> dict[str, Any]:
    """Schedule the client needs to hydrate the Sleep tab (wake anchor + target)."""
    wake = profile.usual_wake_time
    return {
        "wake_time": wake.strftime("%H:%M") if wake else None,
        "target_sleep_hours": float(profile.target_sleep_hours),
    }


def _sleep_block(profile: UserProfile) -> dict[str, Any]:
    return {
        "step": profile.sleep_setup_step,
        "completed_at": (
            profile.sleep_setup_completed_at.isoformat()
            if profile.sleep_setup_completed_at
            else None
        ),
        **sleep_schedule_fields(profile),
    }


async def patch_sleep_setup(
    session: AsyncSession,
    ctx: UserContext,
    *,
    step: int,
    values: dict[str, Any],
    client_updated_at: datetime,
) -> dict[str, Any]:
    """Save (or edit) the sleep schedule: fixed wake time + a 7–9 h target.

    Editable: re-sending replaces the schedule. Older clients still send
    `usual_bedtime` + `usual_wake_time` (+ `sleep_quality_baseline`); their target is
    derived from time in bed and clamped to 7–9 h.
    """
    from app.modules.setup.domain.sleep_schedule import (
        clamp_target_hours,
        parse_hhmm,
        planned_bedtime,
        target_sleep_hours_from_schedule,
    )
    from app.modules.setup.domain.sleep_steps import SLEEP_STEP_BASELINE, SLEEP_STEP_DONE

    profile = ctx.profile
    _ensure_onboarding_complete(profile)
    if step > profile.sleep_setup_step:
        raise ConflictError("Complete the earlier steps first", code="step_out_of_order")
    if step != SLEEP_STEP_BASELINE:
        raise UnprocessableError("Unsupported sleep step", fields=["step"])

    _reject_unknown_keys(
        values,
        frozenset(
            {"usual_bedtime", "usual_wake_time", "sleep_quality_baseline", "target_sleep_hours"}
        ),
    )
    quality = values.get("sleep_quality_baseline")
    if quality is not None and quality not in (1, 2, 3, 4, 5):
        raise UnprocessableError("Invalid sleep_quality_baseline", fields=["sleep_quality_baseline"])
    try:
        wake = parse_hhmm(str(values["usual_wake_time"]))
    except (KeyError, ValueError) as exc:
        raise UnprocessableError("Invalid time", fields=["usual_wake_time"]) from exc

    raw_target = values.get("target_sleep_hours")
    if raw_target is not None:
        if isinstance(raw_target, bool) or not isinstance(raw_target, int | float):
            raise UnprocessableError("Invalid target", fields=["target_sleep_hours"])
        if not 7.0 <= float(raw_target) <= 9.0:
            raise UnprocessableError("Target must be 7–9 h", fields=["target_sleep_hours"])
        target = clamp_target_hours(float(raw_target))
    else:
        try:
            target = target_sleep_hours_from_schedule(str(values["usual_bedtime"]), str(wake)[:5])
        except (KeyError, ValueError) as exc:
            raise UnprocessableError("Invalid time", fields=["usual_bedtime"]) from exc

    now = datetime.now(UTC)
    profile.usual_wake_time = wake
    # Stored as the planned time to be in bed, derived from wake − target − buffer.
    profile.usual_bedtime = planned_bedtime(wake, target)
    if quality is not None:
        profile.sleep_quality_baseline = int(quality)
    profile.target_sleep_hours = target
    profile.sleep_setup_completed_at = profile.sleep_setup_completed_at or now
    profile.sleep_setup_step = SLEEP_STEP_DONE
    profile.updated_at = now
    await session.commit()
    return _sleep_block(profile)


def _plan_inputs_v3(
    profile: UserProfile,
    inv: EquipmentInventory | None,
    activities: list[RecurringActivity],
    effective_status: str,
) -> dict[str, Any]:
    place = profile.training_place or TrainingPlace.gym
    if inv is not None:
        equipment = mirror_from_inventory(inv).value
        inv_hash = sha256_canonical(inv.items)
    elif place == TrainingPlace.gym:
        equipment = "full_gym"
        inv_hash = sha256_canonical(empty_home_items())
    else:
        equipment = "bodyweight"
        inv_hash = sha256_canonical(empty_home_items())

    return {
        "goal": profile.goal.value,
        "training_status": (
            profile.training_experience.value if profile.training_experience else "novice"
        ),
        "days_per_week": profile.training_days_per_week,
        "session_minutes": profile.session_minutes or 60,
        "equipment": equipment,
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
        "effective_screening_status": effective_status,
        "inventory_hash": inv_hash,
        "training_place": place.value,
    }


async def complete_training_setup(
    session: AsyncSession,
    ctx: UserContext,
    body: TrainingCompleteRequest,
) -> dict[str, Any]:
    if not get_flags()["v3_training_setup"]:
        raise ConflictError("Feature not enabled", code="feature_disabled")

    profile = await session.scalar(
        select(UserProfile).where(UserProfile.user_id == ctx.user_id).with_for_update()
    )
    if profile is None:
        raise NotFoundError("Profile not found")
    _ensure_onboarding_complete(profile)

    screening = await current_screening(session, ctx.user_id)
    if screening is None:
        raise ConflictError("Health check is required first", code="screening_required")
    if profile.age_confirmed_at is None:
        raise ConflictError("Consent is required first", code="consent_required")
    if profile.training_experience is None or profile.session_minutes is None:
        raise ConflictError("Training setup is incomplete", code="onboarding_incomplete")
    if profile.training_place is None:
        raise ConflictError("Pick a training place", code="inventory_required")

    inv = await session.get(EquipmentInventory, ctx.user_id)
    if profile.training_place == TrainingPlace.home:
        if inv is None or not inv.weights_known:
            raise ConflictError("Home inventory with known weights is required", code="inventory_required")

    effective = effective_screening_status(
        screening.status.value, screening.clearance_confirmed_at
    )
    cleared = effective == "cleared"
    now = datetime.now(UTC)

    if profile.training_setup_completed_at is not None:
        plan = await session.scalar(
            select(TrainingPlan).where(
                TrainingPlan.user_id == ctx.user_id,
                TrainingPlan.status == PlanStatus.active,
                TrainingPlan.deleted_at.is_(None),
            )
        )
        return _complete_response(profile, plan)

    weekdays = body.training_weekdays
    if cleared:
        if weekdays is None:
            raise UnprocessableError(
                "Pick your training weekdays",
                code="weekdays_count_mismatch",
                fields=["training_weekdays"],
            )
        if len(weekdays) != profile.training_days_per_week:
            raise UnprocessableError(
                "Number of weekdays must equal days per week",
                code="weekdays_count_mismatch",
                fields=["training_weekdays"],
            )
        for day in weekdays:
            if not isinstance(day, int) or day < WEEKDAY_MIN or day > WEEKDAY_MAX:
                raise UnprocessableError("Invalid weekday", fields=["training_weekdays"])
        profile.training_weekdays = sorted(weekdays)

    activities = await active_activities(session, ctx.user_id)
    plan_row: TrainingPlan | None = None
    if cleared:
        if inv is not None and profile.training_place == TrainingPlace.home:
            feasibility = inventory_feasibility(
                place=inv.place.value,
                package=inv.package.value if inv.package else None,
                items=inv.items,
                days_asked=profile.training_days_per_week,
            )
            if profile.training_days_per_week > max(feasibility.offered_days or [0]):
                raise UnprocessableError(
                    "Days not offered for this inventory",
                    code="days_not_offered",
                    fields=["days_per_week"],
                )
        inputs = _plan_inputs_v3(profile, inv, activities, effective or "limited")
        plan_row = await create_initial_plan(
            session,
            user_id=ctx.user_id,
            inputs=inputs,
            plan_client_id=body.plan_client_id,
            activity_id_by_kind={row.kind.value: row.id for row in activities},
            now=now,
            template_version="plan_templates.v2",
        )

    if profile.training_setup_completed_at is None:
        profile.training_setup_completed_at = now
    profile.training_setup_step = max(profile.training_setup_step, TRAINING_STEP_DONE)
    profile.updated_at = now
    await session.commit()
    return _complete_response(profile, plan_row)


def _complete_response(profile: UserProfile, plan: TrainingPlan | None) -> dict[str, Any]:
    payload: dict[str, Any] = {"training": _training_block(profile)}
    if plan is None:
        payload["plan"] = None
    else:
        payload["plan_id"] = str(plan.id)
        payload["plan_version"] = plan.version
    return payload