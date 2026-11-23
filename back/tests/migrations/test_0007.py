"""Alembic 0007 — v3 profile units and setup (TRD §6.8–§6.9).

Full backfill matrix lives in ``tests/migrations/test_0007_0013.py`` (per slice).
"""

from __future__ import annotations

import asyncio
import uuid
from typing import Any

import pytest
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.pool import NullPool

from tests.conftest import TEST_DATABASE_URL, _run_in_thread, run_alembic

pytestmark = pytest.mark.usefixtures("apply_migrations")


async def _exec(query: str, params: dict[str, Any] | None = None) -> list[dict[str, Any]]:
    engine = create_async_engine(TEST_DATABASE_URL, poolclass=NullPool)
    try:
        async with engine.begin() as conn:
            result = await conn.execute(text(query), params or {})
            if result.returns_rows:
                return [dict(row) for row in result.mappings().all()]
            return []
    finally:
        await engine.dispose()


def sql(query: str, params: dict[str, Any] | None = None) -> list[dict[str, Any]]:
    return _run_in_thread(asyncio.run, _exec(query, params))


def _insert_user_with_profile(
    *,
    weight_kg: str | None = "72.5",
    height_cm: int | None = 175,
    equipment: str | None = "full_gym",
) -> str:
    user_id = str(uuid.uuid4())
    email = f"migrate-0007-{uuid.uuid4().hex[:8]}@example.com"
    sql(
        """
        INSERT INTO users (id, identifier, identifier_type, status)
        VALUES (CAST(:id AS uuid), :email, 'email', 'active')
        """,
        {"id": user_id, "email": email},
    )
    sql(
        """
        INSERT INTO user_profiles (
          user_id, weight_kg, height_cm, equipment, country
        ) VALUES (
          CAST(:user_id AS uuid),
          CAST(:weight_kg AS numeric),
          :height_cm,
          CAST(:equipment AS equipment_access),
          'CO'
        )
        """,
        {
            "user_id": user_id,
            "weight_kg": weight_kg,
            "height_cm": height_cm,
            "equipment": equipment,
        },
    )
    return user_id


def _insert_minimal_profile() -> str:
    user_id = str(uuid.uuid4())
    email = f"migrate-0007-min-{uuid.uuid4().hex[:8]}@example.com"
    sql(
        """
        INSERT INTO users (id, identifier, identifier_type, status)
        VALUES (CAST(:id AS uuid), :email, 'email', 'active')
        """,
        {"id": user_id, "email": email},
    )
    sql(
        """
        INSERT INTO user_profiles (user_id, country)
        VALUES (CAST(:user_id AS uuid), 'CO')
        """,
        {"user_id": user_id},
    )
    return user_id


def _cleanup(user_ids: list[str]) -> None:
    for user_id in user_ids:
        sql("DELETE FROM users WHERE id = CAST(:id AS uuid)", {"id": user_id})


def _restore_head() -> None:
    run_alembic("upgrade", "head")


def test_no_birth_date_column() -> None:
    cols = {
        row["column_name"]
        for row in sql(
            """
            SELECT column_name
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'user_profiles'
              AND column_name = 'birth_date'
            """
        )
    }
    assert cols == set()


def test_legacy_profile_backfill() -> None:
    user_id = _insert_user_with_profile()
    try:
        row = sql(
            """
            SELECT
              unit_system::text AS unit_system,
              region_source,
              weight_value::text AS weight_value,
              weight_unit::text AS weight_unit,
              height_value::text AS height_value,
              height_unit::text AS height_unit,
              training_place::text AS training_place,
              food_setup_completed_at IS NULL AS food_setup_null
            FROM user_profiles
            WHERE user_id = CAST(:user_id AS uuid)
            """,
            {"user_id": user_id},
        )[0]
        country_default = sql(
            """
            SELECT column_default
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'user_profiles'
              AND column_name = 'country'
            """
        )[0]["column_default"]
        assert row["unit_system"] == "metric"
        assert row["region_source"] == "legacy_default"
        assert row["weight_value"] == "72.5"
        assert row["weight_unit"] == "kg"
        assert row["height_value"] == "175.0"
        assert row["height_unit"] == "cm"
        assert row["training_place"] == "gym"
        assert row["food_setup_null"] is True
        assert country_default is None
    finally:
        _cleanup([user_id])


def test_body_weight_log_backfill() -> None:
    user_id = _insert_user_with_profile()
    try:
        sql(
            """
            INSERT INTO body_weight_logs (
              user_id, client_id, measured_on, weight_kg, updated_at
            ) VALUES (
              CAST(:user_id AS uuid), CAST(:client_id AS uuid),
              DATE '2026-11-01', 80.0, now()
            )
            """,
            {"user_id": user_id, "client_id": str(uuid.uuid4())},
        )
        row = sql(
            """
            SELECT weight_value::text AS weight_value, weight_unit::text AS weight_unit
            FROM body_weight_logs
            WHERE user_id = CAST(:user_id AS uuid)
            """,
            {"user_id": user_id},
        )[0]
        assert row["weight_value"] == "80.0"
        assert row["weight_unit"] == "kg"
    finally:
        _cleanup([user_id])


def test_v3_weight_bounds_accept_edge_lb() -> None:
    user_id = _insert_minimal_profile()
    try:
        sql(
            """
            UPDATE user_profiles
            SET weight_value = 66.2, weight_unit = 'lb'
            WHERE user_id = CAST(:user_id AS uuid)
            """,
            {"user_id": user_id},
        )
        row = sql(
            """
            SELECT weight_value::text AS weight_value, weight_unit::text AS weight_unit
            FROM user_profiles
            WHERE user_id = CAST(:user_id AS uuid)
            """,
            {"user_id": user_id},
        )[0]
        assert row["weight_value"] == "66.2"
        assert row["weight_unit"] == "lb"
    finally:
        _cleanup([user_id])


def test_downgrade_drops_slice_1_objects() -> None:
    user_id = _insert_user_with_profile()
    try:
        run_alembic("downgrade", "0006_slice_e_proposals")
        cols = {
            row["column_name"]
            for row in sql(
                """
                SELECT column_name
                FROM information_schema.columns
                WHERE table_schema = 'public'
                  AND table_name = 'user_profiles'
                  AND column_name IN ('unit_system', 'region_source', 'weight_value')
                """
            )
        }
        assert cols == set()
        enums = {
            row["typname"]
            for row in sql(
                """
                SELECT typname FROM pg_type
                WHERE typname IN ('unit_system', 'weight_unit', 'height_unit', 'training_place')
                """
            )
        }
        assert enums == set()
        default = sql(
            """
            SELECT column_default
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'user_profiles'
              AND column_name = 'country'
            """
        )[0]["column_default"]
        assert default is not None and "CO" in default
    finally:
        _restore_head()
        _cleanup([user_id])