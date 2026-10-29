"""Profile edits after onboarding (TRD §7.6)."""

from __future__ import annotations

from datetime import UTC, datetime

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.account.service import block_account
from app.modules.onboarding.domain.state import is_under_age
from app.modules.onboarding.service import UserContext
from app.modules.profile.schemas import ProfilePatchRequest, ProfileV1UpdateRequest
from app.modules.profile.service import apply_profile_values
from app.shared.errors import ConflictError, UnprocessableError


def _weekdays_mismatch() -> UnprocessableError:
    return UnprocessableError(
        "Number of weekdays must equal days per week",
        code="weekdays_count_mismatch",
        fields=["training_weekdays"],
    )


async def patch_profile(session: AsyncSession, ctx: UserContext, body: ProfilePatchRequest) -> None:
    profile = ctx.profile
    if profile.onboarding_completed_at is None:
        raise ConflictError("Finish onboarding first", code="onboarding_incomplete")

    nulls = [name for name in body.model_fields_set if getattr(body, name) is None]
    if nulls:
        raise UnprocessableError("Fields cannot be null", fields=sorted(nulls))
    values = body.model_dump(mode="json", exclude_unset=True)
    now = datetime.now(UTC)

    if "birth_year" in values and is_under_age(values["birth_year"], now.year):
        await block_account(session, profile, now)
        await session.commit()
        return

    days = values.get("days_per_week", profile.training_days_per_week)
    days_changed = days != profile.training_days_per_week
    weekdays = values.get("training_weekdays")
    if weekdays is not None and len(weekdays) != days:
        raise _weekdays_mismatch()
    if days_changed and weekdays is None:
        if ctx.effective_status == "cleared":
            raise _weekdays_mismatch()
        values["training_weekdays"] = None

    apply_profile_values(profile, values)
    await session.commit()


async def put_profile_v1(
    session: AsyncSession, ctx: UserContext, body: ProfileV1UpdateRequest
) -> None:
    """Deprecated v1 alias. Kept for one release while the front migrates."""
    values = body.model_dump(mode="json", exclude_none=True)
    if "training_days_per_week" in values and (
        values["training_days_per_week"] != ctx.profile.training_days_per_week
    ):
        values["training_weekdays"] = None
    apply_profile_values(ctx.profile, values)
    await session.commit()
