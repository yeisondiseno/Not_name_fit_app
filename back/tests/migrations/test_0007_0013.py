"""Contract migration guard (TRD §6.8) — run only when `conftest` upgrades past 0012."""

from __future__ import annotations

import pytest

from tests.conftest import TEST_DATABASE_URL, _run_in_thread, run_alembic

pytestmark = pytest.mark.usefixtures("apply_migrations")


@pytest.mark.skip(reason="Enable when conftest upgrades to head including 0013")
def test_0013_refuses_profile_mirror_drift() -> None:
    def _run() -> None:
        import asyncio
        import uuid

        from sqlalchemy import text
        from sqlalchemy.ext.asyncio import create_async_engine
        from sqlalchemy.pool import NullPool

        async def _seed_drift() -> None:
            engine = create_async_engine(TEST_DATABASE_URL, poolclass=NullPool)
            user_id = str(uuid.uuid4())
            async with engine.begin() as conn:
                await conn.execute(
                    text(
                        """
                        INSERT INTO users (id, identifier, identifier_type, status)
                        VALUES (CAST(:id AS uuid), :email, 'email', 'active')
                        """
                    ),
                    {"id": user_id, "email": f"drift-{uuid.uuid4().hex[:8]}@example.com"},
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
                    {"uid": user_id},
                )

        asyncio.run(_seed_drift())
        try:
            run_alembic("upgrade", "0013_v3_contract")
        except RuntimeError as exc:
            assert "mirror drift" in str(exc)
        else:
            raise AssertionError("expected 0013 to refuse mirror drift")

    _run_in_thread(_run)