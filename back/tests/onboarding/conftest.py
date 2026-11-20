"""Onboarding HTTP tests: v2 flow by default; v3-only tests opt out."""

from __future__ import annotations

import pytest


@pytest.fixture(autouse=True)
def _v2_onboarding_unless_v3_test(request: pytest.FixtureRequest, monkeypatch: pytest.MonkeyPatch) -> None:
    if request.node.originalname == "test_v3_variant_rejects_legacy_screen_3":
        return
    from app.config import get_settings

    settings = get_settings()
    merged = dict(settings.feature_flags)
    merged["v3_onboarding_minimal"] = False
    monkeypatch.setattr(settings, "feature_flags", merged)