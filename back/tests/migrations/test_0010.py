"""Alembic 0010a / 0010 — partial outcome and per-set columns."""

from __future__ import annotations

import pytest

from tests.migrations.test_0008 import sql

pytestmark = pytest.mark.usefixtures("apply_migrations")


def test_session_outcome_includes_partial() -> None:
    values = {
        row["enumlabel"]
        for row in sql(
            """
            SELECT e.enumlabel
            FROM pg_type t
            JOIN pg_enum e ON t.oid = e.enumtypid
            WHERE t.typname = 'session_outcome'
            """
        )
    }
    assert "partial" in values


def test_v3_set_enums_exist() -> None:
    types = {
        row["typname"]
        for row in sql(
            """
            SELECT typname
            FROM pg_type
            WHERE typname IN (
              'set_type', 'set_state', 'load_kind', 'band_level',
              'substitution_reason', 'session_type'
            )
            """
        )
    }
    assert types == {
        "set_type",
        "set_state",
        "load_kind",
        "band_level",
        "substitution_reason",
        "session_type",
    }


def test_exercise_logs_v3_columns() -> None:
    cols = {
        row["column_name"]
        for row in sql(
            """
            SELECT column_name
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'exercise_logs'
              AND column_name IN (
                'set_type', 'load_kind', 'state', 'pain_flag', 'seconds', 'exercise_order'
              )
            """
        )
    }
    assert cols == {"set_type", "load_kind", "state", "pain_flag", "seconds", "exercise_order"}


def test_workout_logs_session_columns() -> None:
    cols = {
        row["column_name"]
        for row in sql(
            """
            SELECT column_name
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'workout_logs'
              AND column_name IN ('session_type', 'place', 'sets_done', 'substitution_count')
            """
        )
    }
    assert cols == {"session_type", "place", "sets_done", "substitution_count"}