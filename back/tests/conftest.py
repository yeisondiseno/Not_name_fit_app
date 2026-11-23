"""Async Postgres fixtures: Alembic once per session, rollback per test (TRD §12.1)."""

from __future__ import annotations

import asyncio
import os
import threading
from collections.abc import AsyncIterator, Iterator
from pathlib import Path
from typing import Any

import pytest
from fastapi import FastAPI
from httpx import ASGITransport, AsyncClient
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, create_async_engine
from sqlalchemy.pool import NullPool

BACK_DIR = Path(__file__).resolve().parents[1]
DEFAULT_TEST_DB = "postgresql+asyncpg://fit:fit@localhost:5432/fit"
TEST_DATABASE_URL = os.environ.get("TEST_DATABASE_URL", DEFAULT_TEST_DB)
os.environ["DATABASE_URL"] = TEST_DATABASE_URL
os.environ.setdefault("ENVIRONMENT", "development")


def _run_in_thread(fn: Any, *args: Any, **kwargs: Any) -> Any:
    """Run blocking/asyncio.run work off the pytest-asyncio loop."""
    box: dict[str, Any] = {}

    def runner() -> None:
        try:
            box["result"] = fn(*args, **kwargs)
        except BaseException as exc:  # noqa: BLE001 — surface to the waiting thread
            box["error"] = exc

    thread = threading.Thread(target=runner)
    thread.start()
    thread.join()
    if "error" in box:
        raise box["error"]
    return box.get("result")


def run_alembic(action: str, revision: str) -> None:
    from alembic.config import Config

    from alembic import command

    cfg = Config(str(BACK_DIR / "alembic.ini"))
    cfg.set_main_option("script_location", str(BACK_DIR / "alembic"))
    cfg.set_main_option("sqlalchemy.url", TEST_DATABASE_URL)

    def _run() -> None:
        if action == "upgrade":
            command.upgrade(cfg, revision)
        elif action == "downgrade":
            command.downgrade(cfg, revision)
        else:
            raise ValueError(action)

    _run_in_thread(_run)


async def _async_ping() -> None:
    engine = create_async_engine(TEST_DATABASE_URL, poolclass=NullPool)
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
    finally:
        await engine.dispose()


async def _seed_ruleset() -> None:
    from app.db.session import SessionLocal
    from app.modules.recovery.recompute import ensure_active_ruleset

    async with SessionLocal() as session:
        await ensure_active_ruleset(session)
        await session.commit()


@pytest.fixture()
def v2_onboarding(monkeypatch: pytest.MonkeyPatch) -> None:
    from app.config import get_settings

    settings = get_settings()
    merged = dict(settings.feature_flags)
    merged["v3_onboarding_minimal"] = False
    monkeypatch.setattr(settings, "feature_flags", merged)


@pytest.fixture(scope="session")
def apply_migrations() -> Iterator[None]:
    try:
        _run_in_thread(asyncio.run, _async_ping())
    except Exception as exc:
        pytest.skip(f"Postgres is not available: {exc}")
    run_alembic("upgrade", "0014_sleep_schedule_times")
    _run_in_thread(asyncio.run, _seed_ruleset())
    yield


@pytest.fixture
async def engine(apply_migrations: None) -> AsyncIterator[AsyncEngine]:
    eng = create_async_engine(TEST_DATABASE_URL, poolclass=NullPool)
    yield eng
    await eng.dispose()


@pytest.fixture
async def session(engine: AsyncEngine) -> AsyncIterator[AsyncSession]:
    async with engine.connect() as connection:
        trans = await connection.begin()
        db = AsyncSession(
            bind=connection,
            expire_on_commit=False,
            join_transaction_mode="create_savepoint",
        )
        try:
            yield db
        finally:
            await db.close()
            await trans.rollback()


@pytest.fixture(scope="session")
def app(apply_migrations: None) -> FastAPI:
    from app.main import create_app

    return create_app()


@pytest.fixture
async def client(app: FastAPI, session: AsyncSession) -> AsyncIterator[AsyncClient]:
    from app.db.session import get_session
    from app.modules.coach.rate_limit import ALL_LIMITERS

    for limiter in ALL_LIMITERS:
        limiter.reset()

    async def _override_session() -> AsyncIterator[AsyncSession]:
        yield session

    app.dependency_overrides[get_session] = _override_session
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()
