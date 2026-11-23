"""Application-level authenticated encryption for special-category data (TRD §8).

Envelope: 0x01 || nonce (12 bytes) || AES-256-GCM(ciphertext + tag).
The AAD is table-specific and binds the blob to its row and owner, so a ciphertext
copied to another row or user fails authentication.
"""

from __future__ import annotations

import json
import os
from typing import Any, Protocol
from uuid import UUID

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from app.config import Settings, get_settings

ENVELOPE_VERSION = 1
NONCE_BYTES = 12


class CryptoError(Exception):
    """Decryption or key lookup failed. Never carries plaintext or key material."""


class KeyProvider(Protocol):
    def active_key(self) -> tuple[str, bytes]: ...

    def key(self, key_id: str) -> bytes: ...


class SettingsKeyProvider:
    """Keys from `HEALTH_DATA_KEYS` / `HEALTH_DATA_ACTIVE_KEY_ID`."""

    def __init__(self, settings: Settings | None = None) -> None:
        active_id, keys = (settings or get_settings()).resolved_health_data_keys()
        self._active_id = active_id
        self._keys = keys

    def active_key(self) -> tuple[str, bytes]:
        return self._active_id, self._keys[self._active_id]

    def key(self, key_id: str) -> bytes:
        try:
            return self._keys[key_id]
        except KeyError as exc:
            raise CryptoError("Unknown encryption key id") from exc


_default_provider: KeyProvider | None = None


def default_key_provider() -> KeyProvider:
    global _default_provider
    if _default_provider is None:
        _default_provider = SettingsKeyProvider()
    return _default_provider


def set_default_key_provider(provider: KeyProvider | None) -> None:
    global _default_provider
    _default_provider = provider


def canonical_json(obj: Any) -> bytes:
    return json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")


def encrypt_json(
    obj: Any, *, aad: bytes, provider: KeyProvider | None = None
) -> tuple[bytes, str]:
    key_id, key = (provider or default_key_provider()).active_key()
    nonce = os.urandom(NONCE_BYTES)
    ciphertext = AESGCM(key).encrypt(nonce, canonical_json(obj), aad)
    return bytes([ENVELOPE_VERSION]) + nonce + ciphertext, key_id


def decrypt_json(
    blob: bytes, key_id: str, *, aad: bytes, provider: KeyProvider | None = None
) -> Any:
    if len(blob) < 1 + NONCE_BYTES + 16 or blob[0] != ENVELOPE_VERSION:
        raise CryptoError("Unsupported or malformed envelope")
    key = (provider or default_key_provider()).key(key_id)
    nonce = blob[1 : 1 + NONCE_BYTES]
    try:
        plaintext = AESGCM(key).decrypt(nonce, blob[1 + NONCE_BYTES :], aad)
    except InvalidTag as exc:
        raise CryptoError("Ciphertext failed authentication") from exc
    return json.loads(plaintext.decode("utf-8"))


def health_screening_aad(user_id: UUID, row_id: UUID, questionnaire_version: str) -> bytes:
    return f"health_screenings:{user_id}:{row_id}:{questionnaire_version}".encode()


def pain_areas_aad(user_id: UUID, row_id: UUID) -> bytes:
    return f"pain_areas:{user_id}:{row_id}".encode()


def user_profile_guardrail_aad(user_id: UUID) -> bytes:
    return f"user_profiles:{user_id}:guardrail".encode()


def food_setups_aad(user_id: UUID, revision: int) -> bytes:
    return f"food_setups:{user_id}:{revision}".encode()
