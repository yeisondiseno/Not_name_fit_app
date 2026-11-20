"""Contract migration guard (TRD §6.8) at Alembic head 0013."""

from __future__ import annotations

import asyncio
import os

import pytest
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.pool import NullPool

from tests.conftest import TEST_DATABASE_URL, _run_in_thread, run_alembic
from tests.migrations.test_0007 import sql

pytestmark = pytest.mark.usefixtures("apply_migrations")


def _rebuild_db(revision: str) -> None:
    async def wipe() -> None:
        engine = create_async_engine(TEST_DATABASE_URL, poolclass=NullPool)
        async with engine.begin() as conn:
            await conn.execute(text("DROP SCHEMA public CASCADE"))
            await conn.execute(text("CREATE SCHEMA public"))
        await engine.dispose()

    asyncio.run(wipe())
    run_alembic("upgrade", revision)


def test_0013_mirror_columns_absent_at_head() -> None:
    cols = {
        row["column_name"]
        for row in sql(
            """
            SELECT column_name
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'user_profiles'
              AND column_name IN (
                'weight_kg', 'height_cm', 'equipment', 'onboarding_variant'
              )
            """
        )
    }
    assert cols == set()

    body_cols = {
        row["column_name"]
        for row in sql(
            """
            SELECT column_name
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'body_weight_logs'
              AND column_name = 'weight_kg'
            """
        )
    }
    assert body_cols == set()


@pytest.mark.skipif(
    os.environ.get("RUN_0013_DRIFT_TEST") != "1",
    reason="destructive DB wipe; set RUN_0013_DRIFT_TEST=1 to run",
)
def test_0013_refuses_profile_mirror_drift() -> None:
    def _run() -> None:
        import uuid

        user_id = str(uuid.uuid4())

        async def _seed_drift(uid: str) -> None:
            engine = create_async_engine(TEST_DATABASE_URL, poolclass=NullPool)
            async with engine.begin() as conn:
                await conn.execute(
                    text(
                        """
                        INSERT INTO users (id, identifier, identifier_type, status)
                        VALUES (CAST(:id AS uuid), :email, 'email', 'active')
                        """
                    ),
                    {"id": uid, "email": f"drift-{uuid.uuid4().hex[:8]}@example.com"},
                )
                await conn.execute(
                    text(
                        """
                        INSERT INTO user_profiles (
                          user_id, weight_kg, weight_value, weight_unit,
                          height_cm, height_value, height_unit, country
                        ) VALUES (
                          CAST(:uid AS uuid), 80.0, 72.5, 'kg',
                          180, 175, 'cm', 'CO'
                        )
                        """
                    ),
                    {"uid": uid},
                )
            await engine.dispose()

        try:
            _rebuild_db("0012_v3_food_setup")
            asyncio.run(_seed_drift(user_id))

            async def _assert_drift() -> None:
                engine = create_async_engine(TEST_DATABASE_URL, poolclass=NullPool)
                async with engine.connect() as conn:
                    n = (
                        await conn.execute(
                            text(
                                """
                                SELECT COUNT(*) FROM user_profiles
                                WHERE weight_kg IS NOT NULL AND weight_value IS NOT NULL
                                  AND weight_unit = 'kg' AND weight_kg::numeric <> weight_value
                                """
                            )
                        )
                    ).scalar_one()
                await engine.dispose()
                assert int(n) >= 1, "seeded mirror drift row missing"

            asyncio.run(_assert_drift())
            try:
                run_alembic("upgrade", "0013_v3_contract")
            except Exception as exc:  # noqa: BLE001 — alembic may wrap RuntimeError
                assert "mirror drift" in str(exc) or "0013_refused" in str(exc)
            else:
                raise AssertionError("expected 0013 to refuse mirror drift")
        finally:
            _rebuild_db("head")

    _run_in_thread(_run)
    import tests.conftest as conftest_mod

    _run_in_thread(lambda: asyncio.run(conftest_mod._seed_ruleset()))