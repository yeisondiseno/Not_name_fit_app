"""Coach eval: safety tokens must be substituted before persistence."""

from __future__ import annotations

from app.modules.safety.copy_substitution import substitute_safety_tokens


def test_coach_eval_substitutes_emergency_token() -> None:
    raw = "If symptoms worsen, call [[emergency_number]]."
    out = substitute_safety_tokens(raw, "en", "CO")
    assert "[[" not in out
    assert "123" in out


def test_coach_eval_no_raw_911_in_output_after_substitution() -> None:
    raw = "Emergencia: [[emergency_number]]"
    out = substitute_safety_tokens(raw, "es", "CO")
    assert "911" not in out
    assert "123" in out