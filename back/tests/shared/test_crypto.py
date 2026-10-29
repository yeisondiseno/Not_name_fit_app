"""AES-256-GCM envelope behaviour (TRD §8, §12.1)."""

from __future__ import annotations

import os

import pytest
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from app.config import Settings, SettingsError
from app.shared.crypto import CryptoError, decrypt_json, encrypt_json


class DictProvider:
    def __init__(self, active_id: str, keys: dict[str, bytes]) -> None:
        self._active_id = active_id
        self._keys = keys

    def active_key(self) -> tuple[str, bytes]:
        return self._active_id, self._keys[self._active_id]

    def key(self, key_id: str) -> bytes:
        try:
            return self._keys[key_id]
        except KeyError as exc:
            raise CryptoError("Unknown encryption key id") from exc


PLAIN = {"answers": {"q1": False, "q5": True}, "secret": "UNIQUEPLAINTEXTVALUE"}
AAD = b"health_screenings:user:row:parq7.v1"


@pytest.fixture
def provider() -> DictProvider:
    return DictProvider("k1", {"k1": AESGCM.generate_key(bit_length=256)})


def test_round_trip(provider: DictProvider) -> None:
    blob, key_id = encrypt_json(PLAIN, aad=AAD, provider=provider)
    assert key_id == "k1"
    assert decrypt_json(blob, key_id, aad=AAD, provider=provider) == PLAIN


def test_wrong_aad_fails(provider: DictProvider) -> None:
    blob, key_id = encrypt_json(PLAIN, aad=AAD, provider=provider)
    with pytest.raises(CryptoError):
        decrypt_json(blob, key_id, aad=b"health_screenings:other:row:parq7.v1", provider=provider)


def test_unknown_key_id_fails(provider: DictProvider) -> None:
    blob, _key_id = encrypt_json(PLAIN, aad=AAD, provider=provider)
    with pytest.raises(CryptoError):
        decrypt_json(blob, "missing", aad=AAD, provider=provider)


def test_rotated_key_decrypts_old_blobs() -> None:
    old = os.urandom(32)
    new = os.urandom(32)
    writer = DictProvider("old", {"old": old})
    blob, key_id = encrypt_json(PLAIN, aad=AAD, provider=writer)
    rotated = DictProvider("new", {"old": old, "new": new})
    assert decrypt_json(blob, key_id, aad=AAD, provider=rotated) == PLAIN


def test_ciphertext_does_not_contain_plaintext(provider: DictProvider) -> None:
    blob, _key_id = encrypt_json(PLAIN, aad=AAD, provider=provider)
    assert b"UNIQUEPLAINTEXTVALUE" not in blob
    assert b"q5" not in blob


def test_startup_fails_without_key_outside_dev(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("ENVIRONMENT", "production")
    monkeypatch.setenv("JWT_SECRET", "x" * 32)
    monkeypatch.delenv("HEALTH_DATA_KEYS", raising=False)
    monkeypatch.delenv("HEALTH_DATA_ACTIVE_KEY_ID", raising=False)
    with pytest.raises(SettingsError, match="HEALTH_DATA"):
        Settings(_env_file=None)
