"""Alembic 0008 — equipment inventory and screening answered_in (TRD §6.10)."""

from __future__ import annotations

import asyncio
import json
import uuid
from typing import Any

import pytest
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.pool import NullPool

from tests.conftest import TEST_DATABASE_URL, _run_in_thread, run_alembic
from tests.migrations.test_0007 import _cleanup, _insert_user_with_profile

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


def _restore_head() -> None:
    run_alembic("upgrade", "head")


def test_equipment_inventories_table_exists() -> None:
    tables = {
        row["table_name"]
        for row in sql(
            """
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
              AND table_name = 'equipment_inventories'
            """
        )
    }
    assert tables == {"equipment_inventories"}


def test_health_screenings_answered_in_column() -> None:
    cols = {
        row["column_name"]
        for row in sql(
            """
            SELECT column_name
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'health_screenings'
              AND column_name = 'answered_in'
            """
        )
    }
    assert cols == {"answered_in"}


def test_inventory_backfill_full_gym() -> None:
    run_alembic("downgrade", "0007_v3_profile_units_setup")
    user_id = _insert_user_with_profile(equipment="full_gym")
    try:
        run_alembic("upgrade", "head")
        row = sql(
            """
            SELECT
              place::text AS place,
              package::text AS package,
              weights_known,
              source,
              items
            FROM equipment_inventories
            WHERE user_id = CAST(:user_id AS uuid)
            """,
            {"user_id": user_id},
        )[0]
        items = row["items"] if isinstance(row["items"], dict) else json.loads(row["items"])
        assert row["place"] == "gym"
        assert row["package"] == "full_gym"
        assert row["weights_known"] is True
        assert row["source"] == "migrated_v2"
        assert items["schema"] == "equipment_inventory.v1"
    finally:
        _restore_head()
        _cleanup([user_id])


def test_inventory_backfill_home_dumbbells_weights_unknown() -> None:
    run_alembic("downgrade", "0007_v3_profile_units_setup")
    user_id = _insert_user_with_profile(equipment="home_dumbbells")
    try:
        run_alembic("upgrade", "head")
        row = sql(
            """
            SELECT weights_known, place::text AS place, items
            FROM equipment_inventories
            WHERE user_id = CAST(:user_id AS uuid)
            """,
            {"user_id": user_id},
        )[0]
        items = row["items"] if isinstance(row["items"], dict) else json.loads(row["items"])
        assert row["place"] == "home"
        assert row["weights_known"] is False
        assert items["dumbbells"]["weights"] == []
    finally:
        _restore_head()
        _cleanup([user_id])


def test_downgrade_drops_slice_2_objects() -> None:
    user_id = _insert_user_with_profile()
    try:
        run_alembic("downgrade", "0007_v3_profile_units_setup")
        tables = {
            row["table_name"]
            for row in sql(
                """
                SELECT table_name
                FROM information_schema.tables
                WHERE table_schema = 'public'
                  AND table_name = 'equipment_inventories'
                """
            )
        }
        assert tables == set()
        cols = {
            row["column_name"]
            for row in sql(
                """
                SELECT column_name
                FROM information_schema.columns
                WHERE table_schema = 'public'
                  AND table_name = 'health_screenings'
                  AND column_name = 'answered_in'
                """
            )
        }
        assert cols == set()
    finally:
        _restore_head()
        _cleanup([user_id])