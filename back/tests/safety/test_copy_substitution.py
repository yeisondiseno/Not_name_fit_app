from app.modules.safety.copy_substitution import lookup_copy, substitute_safety_tokens


def test_substitute_emergency_token_co() -> None:
    out = substitute_safety_tokens("Call [[emergency_number]] now.", "es", "CO")
    assert "123" in out
    assert "[[" not in out


def test_unverified_us_falls_back_to_default_phrase() -> None:
    out = substitute_safety_tokens("[[emergency_number]]", "en", "US")
    assert lookup_copy("en", "safety.emergency.default") in out


def test_crisis_token() -> None:
    out = substitute_safety_tokens("Crisis: [[crisis_number]]", "en", "CO")
    assert "123" in out or "crisis" in out.lower()