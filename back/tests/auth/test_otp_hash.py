"""OTP hashes must not be unsalted SHA-256 of the 6-digit space (BSEC-A-002)."""

from __future__ import annotations

import hashlib

from app.modules.auth.service import hash_otp, hash_value, otp_matches

PEPPER = "unit-test-otp-pepper-not-in-db"
CODE = "847291"


def test_otp_hmac_does_not_match_raw_sha256() -> None:
    stored = hash_otp(CODE, PEPPER)
    raw = hashlib.sha256(CODE.encode("utf-8")).hexdigest()
    assert stored != raw
    assert stored != hash_value(CODE)


def test_known_plaintext_table_misses() -> None:
    stored = hash_otp(CODE, PEPPER)
    for i in (0, 1, 123456, 847291, 999999):
        candidate = f"{i:06d}"
        digest = hashlib.sha256(candidate.encode("utf-8")).hexdigest()
        assert digest != stored


def test_otp_matches_with_pepper_only() -> None:
    stored = hash_otp(CODE, PEPPER)
    assert otp_matches(CODE, stored, PEPPER) is True
    assert otp_matches(CODE, stored, "wrong-pepper") is False
    assert otp_matches("000000", stored, PEPPER) is False


def test_refresh_token_hash_stays_sha256() -> None:
    token = "high-entropy-refresh-token-value"
    assert hash_value(token) == hashlib.sha256(token.encode("utf-8")).hexdigest()
