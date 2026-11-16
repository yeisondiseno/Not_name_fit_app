"""Alembic 0011 smoke: plan_reviews and proposal origins."""

from __future__ import annotations

import uuid
from typing import Any

import pytest
from sqlalchemy import text

from tests.conftest import _run_in_thread, run_alembic
from tests.migrations.test_0006 import _cleanup, _insert_plan, _insert_user, sql

pytestmark = pytest.mark.usefixtures("apply_migrations")


def _insert_review(user_id: str, plan_id: str) -> None:
    sql(
        """
        INSERT INTO plan_reviews (
          user_id, client_id, plan_id, kind, function_version, decision_code, inputs_summary
        ) VALUES (
          CAST(:user_id AS uuid),
          CAST(:client_id AS uuid),
          CAST(:plan_id AS uuid),
          'closing',
          '1.0.0',
          'keep_progress',
          '{"sessions_with_set_logs": 5, "adherence_rate": 0.85}'::jsonb
        )
        """,
        {
            "user_id": user_id,
            "client_id": str(uuid.uuid4()),
            "plan_id": plan_id,
        },
    )


def test_plan_reviews_table_and_enums_exist() -> None:
    user_id = _insert_user()
    plan_id = _insert_plan(user_id)
    try:
        _insert_review(user_id, plan_id)
        count = sql(
            "SELECT COUNT(*) AS n FROM plan_reviews WHERE user_id = CAST(:id AS uuid)",
            {"id": user_id},
        )
        assert count[0]["n"] == 1
        enums = {
            row["typname"]
            for row in sql(
                """
                SELECT typname FROM pg_type
                WHERE typname IN ('review_kind', 'review_decision', 'proposal_origin')
                """
            )
        }
        assert enums == {"review_kind", "review_decision", "proposal_origin"}
    finally:
        _cleanup([user_id])


def test_downgrade_drops_slice5_objects() -> None:
    user_id = _insert_user()
    plan_id = _insert_plan(user_id)
    try:
        _insert_review(user_id, plan_id)
        run_alembic("downgrade", "0010_v3_set_logs_session")
        tables = {
            row["table_name"]
            for row in sql(
                """
                SELECT table_name FROM information_schema.tables
                WHERE table_schema = 'public' AND table_name = 'plan_reviews'
                """
            )
        }
        assert tables == set()
    finally:
        run_alembic("upgrade", "head")
        _cleanup([user_id])