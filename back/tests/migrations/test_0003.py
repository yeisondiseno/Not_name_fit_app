"""Alembic 0003 upgrade/downgrade and Slice B constraints (TRD §13.1)."""

from __future__ import annotations

import asyncio
import uuid
from typing import Any

import pytest
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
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


def _insert_user() -> str:
    user_id = str(uuid.uuid4())
    email = f"migrate-0003-{uuid.uuid4().hex[:8]}@example.com"
    sql(
        """
        INSERT INTO users (id, identifier, identifier_type, status)
        VALUES (CAST(:id AS uuid), :email, 'email', 'active')
        """,
        {"id": user_id, "email": email},
    )
    return user_id


def _cleanup(user_ids: list[str]) -> None:
    for user_id in user_ids:
        sql("DELETE FROM users WHERE id = CAST(:id AS uuid)", {"id": user_id})


def _restore_head() -> None:
    run_alembic("upgrade", "head")


def _insert_plan(
    user_id: str,
    *,
    status: str = "active",
    client_id: str | None = None,
    version: int = 1,
) -> str:
    plan_client_id = client_id or str(uuid.uuid4())
    sql(
        """
        INSERT INTO training_plans (
          user_id, client_id, version, status, template_version, generator_version,
          inputs_snapshot, inputs_hash, output_hash, mesocycle_weeks,
          starts_on, ends_on, updated_at
        ) VALUES (
          CAST(:user_id AS uuid), CAST(:client_id AS uuid), :version,
          CAST(:status AS plan_status), 'plan.v0', 'gen.v0',
          '{}'::jsonb, 'in-hash', 'out-hash', 4,
          DATE '2026-11-02', DATE '2026-11-29', now()
        )
        """,
        {
            "user_id": user_id,
            "client_id": plan_client_id,
            "version": version,
            "status": status,
        },
    )
    return plan_client_id


def test_upgrade_backfills_workout_source_free() -> None:
    run_alembic("downgrade", "0002_slice_a_onboarding")
    user_id = _insert_user()
    client_id = str(uuid.uuid4())
    try:
        sql(
            """
            INSERT INTO workout_logs (
              user_id, client_id, date, type, duration_min, rpe, updated_at
            ) VALUES (
              CAST(:user_id AS uuid), CAST(:client_id AS uuid), DATE '2026-10-20',
              'strength', 45, 7, now()
            )
            """,
            {"user_id": user_id, "client_id": client_id},
        )
        run_alembic("upgrade", "0003_slice_b_plan")
        rows = sql(
            """
            SELECT source::text AS source, plan_session_client_id, outcome::text AS outcome,
                   band_applied
            FROM workout_logs
            WHERE user_id = CAST(:user_id AS uuid) AND client_id = CAST(:client_id AS uuid)
            """,
            {"user_id": user_id, "client_id": client_id},
        )
        assert len(rows) == 1
        assert rows[0]["source"] == "free"
        assert rows[0]["plan_session_client_id"] is None
        assert rows[0]["outcome"] is None
        assert rows[0]["band_applied"] is None
    finally:
        _restore_head()
        _cleanup([user_id])


def test_downgrade_drops_slice_b_objects() -> None:
    user_id = _insert_user()
    try:
        _insert_plan(user_id)
        run_alembic("downgrade", "0002_slice_a_onboarding")
        tables = {
            row["table_name"]
            for row in sql(
                """
                SELECT table_name FROM information_schema.tables
                WHERE table_schema = 'public'
                  AND table_name IN ('training_plans', 'plan_sessions', 'exercise_logs')
                """
            )
        }
        assert tables == set()
        columns = {
            row["column_name"]
            for row in sql(
                """
                SELECT column_name FROM information_schema.columns
                WHERE table_schema = 'public' AND table_name = 'workout_logs'
                  AND column_name IN (
                    'plan_session_client_id', 'outcome', 'band_applied', 'source'
                  )
                """
            )
        }
        assert columns == set()
        types = {
            row["typname"]
            for row in sql(
                """
                SELECT typname FROM pg_type
                WHERE typname IN (
                  'plan_status', 'session_kind', 'session_outcome', 'workout_source'
                )
                """
            )
        }
        assert types == set()
    finally:
        _restore_head()
        _cleanup([user_id])


def test_one_active_plan_per_user() -> None:
    user_id = _insert_user()
    try:
        _insert_plan(user_id, status="active")
        with pytest.raises(IntegrityError) as exc:
            _insert_plan(user_id, status="active")
        assert "uq_training_plans_active" in str(exc.value.orig) or "uq_training_plans_active" in str(
            exc.value
        )
        _insert_plan(user_id, status="superseded")
    finally:
        _cleanup([user_id])


def test_weekday_and_band_applied_checks() -> None:
    user_id = _insert_user()
    plan_client_id = str(uuid.uuid4())
    session_client_id = str(uuid.uuid4())
    try:
        plan_id = sql(
            """
            INSERT INTO training_plans (
              user_id, client_id, version, status, template_version, generator_version,
              inputs_snapshot, inputs_hash, output_hash, mesocycle_weeks,
              starts_on, ends_on, updated_at
            ) VALUES (
              CAST(:user_id AS uuid), CAST(:client_id AS uuid), 1, 'active',
              'plan.v0', 'gen.v0', '{}'::jsonb, 'in', 'out', 4,
              DATE '2026-11-02', DATE '2026-11-29', now()
            )
            RETURNING id::text AS id
            """,
            {"user_id": user_id, "client_id": plan_client_id},
        )[0]["id"]
        with pytest.raises(IntegrityError) as exc:
            sql(
                """
                INSERT INTO plan_sessions (
                  plan_id, user_id, client_id, week_index, day_index, weekday,
                  scheduled_on, kind, name_key, planned_minutes, updated_at
                ) VALUES (
                  CAST(:plan_id AS uuid), CAST(:user_id AS uuid), CAST(:client_id AS uuid),
                  1, 1, 8, DATE '2026-11-02', 'strength', 'upper_a', 60, now()
                )
                """,
                {"plan_id": plan_id, "user_id": user_id, "client_id": session_client_id},
            )
        assert "ck_plan_sessions_weekday" in str(exc.value.orig) or "weekday" in str(exc.value)

        with pytest.raises(IntegrityError) as exc:
            sql(
                """
                INSERT INTO workout_logs (
                  user_id, client_id, date, type, duration_min, rpe, updated_at, band_applied
                ) VALUES (
                  CAST(:user_id AS uuid), CAST(:client_id AS uuid), DATE '2026-11-02',
                  'strength', 45, 7, now(), 'blue'
                )
                """,
                {"user_id": user_id, "client_id": str(uuid.uuid4())},
            )
        assert "ck_workout_logs_band_applied" in str(exc.value.orig) or "band_applied" in str(
            exc.value
        )
    finally:
        _cleanup([user_id])


def test_recurring_activity_delete_sets_session_fk_null() -> None:
    user_id = _insert_user()
    try:
        activity_id = sql(
            """
            INSERT INTO recurring_activities (
              user_id, client_id, kind, weekdays, minutes, effort, updated_at
            ) VALUES (
              CAST(:user_id AS uuid), CAST(:client_id AS uuid), 'running',
              ARRAY[2]::SMALLINT[], 40, 'moderate', now()
            )
            RETURNING id::text AS id
            """,
            {"user_id": user_id, "client_id": str(uuid.uuid4())},
        )[0]["id"]
        plan_id = sql(
            """
            INSERT INTO training_plans (
              user_id, client_id, version, status, template_version, generator_version,
              inputs_snapshot, inputs_hash, output_hash, mesocycle_weeks,
              starts_on, ends_on, updated_at
            ) VALUES (
              CAST(:user_id AS uuid), CAST(:client_id AS uuid), 1, 'active',
              'plan.v0', 'gen.v0', '{}'::jsonb, 'in', 'out', 4,
              DATE '2026-11-02', DATE '2026-11-29', now()
            )
            RETURNING id::text AS id
            """,
            {"user_id": user_id, "client_id": str(uuid.uuid4())},
        )[0]["id"]
        session_id = sql(
            """
            INSERT INTO plan_sessions (
              plan_id, user_id, client_id, week_index, day_index, weekday,
              scheduled_on, kind, name_key, planned_minutes, recurring_activity_id,
              updated_at
            ) VALUES (
              CAST(:plan_id AS uuid), CAST(:user_id AS uuid), CAST(:client_id AS uuid),
              1, 1, 2, DATE '2026-11-03', 'recurring_block', 'run', 40,
              CAST(:activity_id AS uuid), now()
            )
            RETURNING id::text AS id
            """,
            {
                "plan_id": plan_id,
                "user_id": user_id,
                "client_id": str(uuid.uuid4()),
                "activity_id": activity_id,
            },
        )[0]["id"]
        sql(
            "DELETE FROM recurring_activities WHERE id = CAST(:id AS uuid)",
            {"id": activity_id},
        )
        rows = sql(
            """
            SELECT recurring_activity_id FROM plan_sessions
            WHERE id = CAST(:id AS uuid)
            """,
            {"id": session_id},
        )
        assert rows[0]["recurring_activity_id"] is None
    finally:
        _cleanup([user_id])
