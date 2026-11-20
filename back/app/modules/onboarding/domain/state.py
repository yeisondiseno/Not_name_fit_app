"""Pure onboarding rules: screens, step pointer, account state, age gate (TRD §6.4–§6.5)."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Literal

from app.modules.onboarding.domain.limits import MIN_AGE_YEARS

if TYPE_CHECKING:
    from app.db.models import UserProfile

AccountState = Literal["onboarding", "blocked", "active", "active_limited"]
Variant = Literal["full", "short", "v3"]

FLOW_VERSION = "v2"
FLOW_VERSION_V3 = "v3"
V3_COMPLETE_STEP = 2

SCREENS_V3: tuple[int, ...] = (0, 1)

SCREEN_CONSENT = 0
SCREEN_ABOUT_YOU = 1
SCREEN_HEALTH_CHECK = 2
SCREEN_BODY = 3
SCREEN_GOAL = 4
SCREEN_WEEK = 5
SCREEN_SLEEP = 6
SCREEN_REVEAL = 7

SCREENS_BY_VARIANT: dict[str, tuple[int, ...]] = {
    "full": (0, 1, 2, 3, 4, 5, 6, 7),
    "short": (0, 1, 2, 4, 5, 7),
    "v3": SCREENS_V3,
}

# Screens written with PATCH /onboarding; 0, 2 and 7 have dedicated endpoints.
PATCHABLE_SCREENS: frozenset[int] = frozenset({1, 3, 4, 5, 6})

# Mirrors `mesocycle_weeks_by_status` in rulesets/plan/plan_templates.v1.json (Slice B).
MESOCYCLE_WEEKS: dict[str, int] = {"novice": 4, "intermediate": 6, "advanced": 8}


def variant_for_flag(onboarding_body_sleep: bool, *, v3_minimal: bool = True) -> Variant:
    """Post–Slice 7: new consents always use v3 minimal onboarding."""
    return "v3"


def is_v3_flow(variant: str) -> bool:
    return variant == "v3"


def profile_onboarding_variant(profile: UserProfile) -> Variant:
    """Post-0013: variant column dropped; infer from flags and step pointer."""
    from app.modules.config.flags import get_flags

    if not get_flags()["v3_onboarding_minimal"]:
        return "full"
    if profile.onboarding_step > V3_COMPLETE_STEP:
        return "full"
    return "v3"


def flow_version_for_variant(variant: str) -> str:
    return FLOW_VERSION_V3 if is_v3_flow(variant) else FLOW_VERSION


def screens_for(variant: str) -> tuple[int, ...]:
    return SCREENS_BY_VARIANT.get(variant, SCREENS_BY_VARIANT["full"])


def next_enabled_screen_after(screen: int, screens: tuple[int, ...]) -> int:
    for candidate in screens:
        if candidate > screen:
            return candidate
    return screens[-1]


def advance_step(current: int, submitted: int, screens: tuple[int, ...]) -> int:
    """The pointer never goes down: edits of earlier screens keep it where it is."""
    return max(current, next_enabled_screen_after(submitted, screens))


def is_under_age(birth_year: int, current_year: int) -> bool:
    """Self-declared 18+: only a birth year that is certainly under 18 blocks."""
    return current_year - birth_year < MIN_AGE_YEARS


def effective_screening_status(
    status: str | None, clearance_confirmed_at: datetime | None
) -> str | None:
    if status is None:
        return None
    if status == "cleared" or clearance_confirmed_at is not None:
        return "cleared"
    return "limited"


def derive_account_state(
    *,
    blocked_at: datetime | None,
    onboarding_completed_at: datetime | None,
    screening_status: str | None,
    clearance_confirmed_at: datetime | None,
) -> AccountState:
    if blocked_at is not None:
        return "blocked"
    if onboarding_completed_at is None:
        return "onboarding"
    if screening_status == "limited" and clearance_confirmed_at is None:
        return "active_limited"
    return "active"
