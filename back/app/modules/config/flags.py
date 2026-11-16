"""Server-served feature flags (TRD §11).

Defaults must stay identical to `front/src/flags/defaults.ts`. Safety features (consent,
18+ gate, screening, Blocked/ActiveLimited, export/delete, encryption) are never flags.
"""

from __future__ import annotations

from typing import Final

from app.config import Settings, get_settings

FLAGS_VERSION: Final = "2026-11-11.1"

DEFAULT_FLAGS: Final[dict[str, bool]] = {
    "onboarding_body_sleep": True,
    "analytics_enabled": True,
    "slice_b_guided_plan": True,
    "slice_c_today_v2": True,
    "slice_d_food_anchors": True,
    "slice_e_coach_proposals": True,
    "v3_onboarding_minimal": False,
    "v3_training_setup": False,
    "v3_today_routine": False,
    "v3_guided_session": False,
    "v3_mesocycle_closing": False,
    "v3_food_setup": False,
    "v3_sleep_setup": False,
    "analytics_us_enabled": True,
    "sex_prefer_not_to_say": False,
}


def get_flags(settings: Settings | None = None) -> dict[str, bool]:
    settings = settings or get_settings()
    overrides = dict(settings.feature_flags)
    if settings.is_development:
        overrides.setdefault("v3_onboarding_minimal", True)
        overrides.setdefault("v3_training_setup", True)
        overrides.setdefault("v3_today_routine", True)
        overrides.setdefault("v3_guided_session", True)
        overrides.setdefault("v3_mesocycle_closing", True)
        overrides.setdefault("v3_food_setup", True)
        overrides.setdefault("v3_sleep_setup", True)
    return {name: bool(overrides.get(name, default)) for name, default in DEFAULT_FLAGS.items()}


def flags_payload(settings: Settings | None = None) -> dict[str, object]:
    settings = settings or get_settings()
    return {
        "version": settings.feature_flags_version or FLAGS_VERSION,
        "flags": get_flags(settings),
    }
