"""Server-served feature flags (TRD §11).

Defaults must stay identical to `front/src/flags/defaults.ts`. Safety features (consent,
18+ gate, screening, Blocked/ActiveLimited, export/delete, encryption) are never flags.
"""

from __future__ import annotations

from typing import Final

from app.config import Settings, get_settings

FLAGS_VERSION: Final = "2026-10-29.1"

DEFAULT_FLAGS: Final[dict[str, bool]] = {
    "onboarding_body_sleep": True,
    "analytics_enabled": True,
    "slice_b_guided_plan": False,
    "slice_c_today_v2": False,
    "slice_d_food_anchors": False,
    "slice_e_coach_proposals": False,
}


def get_flags(settings: Settings | None = None) -> dict[str, bool]:
    overrides = (settings or get_settings()).feature_flags
    return {name: bool(overrides.get(name, default)) for name, default in DEFAULT_FLAGS.items()}


def flags_payload(settings: Settings | None = None) -> dict[str, object]:
    settings = settings or get_settings()
    return {
        "version": settings.feature_flags_version or FLAGS_VERSION,
        "flags": get_flags(settings),
    }
