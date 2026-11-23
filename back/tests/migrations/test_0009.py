"""Alembic 0009 — walk/complementary/rest logs and plan columns."""

from __future__ import annotations

import pytest

from tests.migrations.test_0008 import _restore_head, sql

pytestmark = pytest.mark.usefixtures("apply_migrations")


def test_walk_and_rest_tables_exist() -> None:
    tables = {
        row["table_name"]
        for row in sql(
            """
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
              AND table_name IN ('walk_logs', 'complementary_logs', 'rest_logs')
            """
        )
    }
    assert tables == {"walk_logs", "complementary_logs", "rest_logs"}


def test_training_plans_walk_columns() -> None:
    cols = {
        row["column_name"]
        for row in sql(
            """
            SELECT column_name
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'training_plans'
              AND column_name IN ('walk_level', 'day_kinds')
            """
        )
    }
    assert cols == {"walk_level", "day_kinds"}


def test_session_kind_has_complementary() -> None:
    row = sql(
        """
        SELECT e.enumlabel AS label
        FROM pg_enum e
        JOIN pg_type t ON t.oid = e.enumtypid
        WHERE t.typname = 'session_kind'
          AND e.enumlabel = 'complementary'
        """
    )
    assert len(row) == 1


def test_downgrade_drops_new_tables() -> None:
    from tests.conftest import run_alembic

    run_alembic("downgrade", "0008_v3_training_setup_inventory")
    tables = {
        row["table_name"]
        for row in sql(
            """
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
              AND table_name = 'walk_logs'
            """
        )
    }
    assert tables == set()
    _restore_head()