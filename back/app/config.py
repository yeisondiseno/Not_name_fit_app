import base64
import binascii
from functools import lru_cache
from typing import Self

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

DEFAULT_JWT_SECRET = "change-me-in-dev"
DEV_HEALTH_DATA_KEY_ID = "dev-insecure"
# Fixed 32-byte key, accepted only when environment == "development".
DEV_HEALTH_DATA_KEY = base64.b64encode(b"not-name-fit-dev-key-0123456789!").decode("ascii")


class SettingsError(RuntimeError):
    """Raised at startup when the configuration is unsafe for the environment."""


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    database_url: str = "postgresql+asyncpg://fit:fit@localhost:5432/fit"
    jwt_secret: str = DEFAULT_JWT_SECRET
    jwt_algorithm: str = "HS256"
    access_token_minutes: int = 30
    refresh_token_days: int = 30
    verification_code_ttl_minutes: int = 15
    environment: str = "development"
    # The mobile app does not need CORS; list explicit web origins only when required.
    cors_origins: list[str] = []
    dev_verification_code: str = "123456"
    sentry_dsn: str | None = None
    cron_secret: str | None = None
    # HMAC pepper for 6-digit OTPs (BSEC-A-002). Falls back to jwt_secret. Not stored in the DB.
    otp_pepper: str = ""
    # Login codes by email (Resend). Not used in development.
    resend_api_key: str = ""
    email_from: str = "Followfitt <codigo@followfitt.com>"

    # Health-data encryption (TRD §8.3). JSON object {"<key_id>": "<base64 32 bytes>"}.
    health_data_keys: dict[str, str] = {}
    health_data_active_key_id: str = ""

    # Feature flags (TRD §11): JSON object of booleans merged over code defaults.
    feature_flags: dict[str, bool] = {}
    feature_flags_version: str | None = None

    # Consent and clearance wording versions the server accepts.
    accepted_policy_versions: list[str] = ["2026-10"]
    clearance_wording_versions: list[str] = ["clearance.v1"]

    @property
    def is_development(self) -> bool:
        return self.environment == "development"

    @property
    def resolved_otp_pepper(self) -> str:
        return self.otp_pepper or self.jwt_secret

    def resolved_health_data_keys(self) -> tuple[str, dict[str, bytes]]:
        """Return (active_key_id, {key_id: raw_key}) after validation."""
        keys = dict(self.health_data_keys)
        active = self.health_data_active_key_id
        if not keys and self.is_development:
            keys = {DEV_HEALTH_DATA_KEY_ID: DEV_HEALTH_DATA_KEY}
            active = active or DEV_HEALTH_DATA_KEY_ID
        decoded: dict[str, bytes] = {}
        for key_id, encoded in keys.items():
            try:
                raw = base64.b64decode(encoded, validate=True)
            except (binascii.Error, ValueError) as exc:
                raise SettingsError(f"HEALTH_DATA_KEYS[{key_id}] is not valid base64") from exc
            if len(raw) != 32:
                raise SettingsError(f"HEALTH_DATA_KEYS[{key_id}] must decode to 32 bytes")
            decoded[key_id] = raw
        if not active or active not in decoded:
            raise SettingsError("HEALTH_DATA_ACTIVE_KEY_ID must name a key in HEALTH_DATA_KEYS")
        return active, decoded

    @property
    def uses_dev_health_key(self) -> bool:
        return not self.health_data_keys and self.is_development

    @model_validator(mode="after")
    def _check_runtime_safety(self) -> Self:
        if self.is_development:
            return self
        if self.jwt_secret == DEFAULT_JWT_SECRET or len(self.jwt_secret) < 32:
            raise SettingsError("JWT_SECRET must be set (>= 32 chars) outside development")
        if "*" in self.cors_origins:
            raise SettingsError("CORS_ORIGINS must not contain '*' outside development")
        if DEV_HEALTH_DATA_KEY_ID in self.health_data_keys:
            raise SettingsError("The development health-data key is not allowed here")
        self.resolved_health_data_keys()
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
