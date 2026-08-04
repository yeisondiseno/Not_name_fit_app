from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    database_url: str = "postgresql+asyncpg://fit:fit@localhost:5432/fit"
    jwt_secret: str = "change-me-in-dev"
    jwt_algorithm: str = "HS256"
    access_token_minutes: int = 30
    refresh_token_days: int = 30
    verification_code_ttl_minutes: int = 15
    environment: str = "development"
    cors_origins: list[str] = ["*"]
    dev_verification_code: str = "123456"
    sentry_dsn: str | None = None
    cron_secret: str | None = None


@lru_cache
def get_settings() -> Settings:
    return Settings()
