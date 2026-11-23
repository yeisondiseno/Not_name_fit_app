"""Server-served feature flags (TRD §11).

Defaults must stay identical to `front/src/flags/defaults.ts`. Safety features (consent,
18+ gate, screening, Blocked/ActiveLimited, export/delete, encryption) are never flags.
"""

from __future__ import annotations

from typing import Final

from app.config import Settings, get_settings

FLAGS_VERSION: Final = "2026-11-16.1"

DEFAULT_FLAGS: Final[dict[str, bool]] = {
    "analytics_enabled": True,
    "v3_onboarding_minimal": True,
    "v3_training_setup": True,
    "v3_today_routine": True,
    "v3_guided_session": True,
    "v3_mesocycle_closing": True,
    "v3_food_setup": True,
    "v3_sleep_setup": True,
    "analytics_us_enabled": True,
    "sex_prefer_not_to_say": False,
}


def get_flags(settings: Settings | None = None) -> dict[str, bool]:
    settings = settings or get_settings()
    overrides = dict(settings.feature_flags)
    return {name: bool(overrides.get(name, default)) for name, default in DEFAULT_FLAGS.items()}


def flags_payload(settings: Settings | None = None) -> dict[str, object]:
    settings = settings or get_settings()
    return {
        "version": settings.feature_flags_version or FLAGS_VERSION,
        "flags": get_flags(settings),
    }