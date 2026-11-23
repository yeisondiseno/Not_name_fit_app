"""Alembic 0006 upgrade/downgrade and Slice E constraints (TRD §13.4)."""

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
    email = f"migrate-0006-{uuid.uuid4().hex[:8]}@example.com"
    sql(
        """
        INSERT INTO users (id, identifier, identifier_type, status)
        VALUES (CAST(:id AS uuid), :email, 'email', 'active')
        """,
        {"id": user_id, "email": email},
    )
    return user_id


def _insert_plan(user_id: str) -> str:
    plan_id = str(uuid.uuid4())
    sql(
        """
        INSERT INTO training_plans (
          id, user_id, client_id, version, status, template_version, generator_version,
          inputs_snapshot, inputs_hash, output_hash, mesocycle_weeks,
          starts_on, ends_on, updated_at
        ) VALUES (
          CAST(:plan_id AS uuid), CAST(:user_id AS uuid), CAST(:client_id AS uuid), 1,
          'active', 'plan.v0', 'gen.v0',
          '{}'::jsonb, 'in-hash', 'out-hash', 4,
          DATE '2026-11-02', DATE '2026-11-29', now()
        )
        """,
        {
            "plan_id": plan_id,
            "user_id": user_id,
            "client_id": str(uuid.uuid4()),
        },
    )
    return plan_id


def _insert_proposal(
    user_id: str,
    plan_id: str,
    *,
    status: str = "pending",
    diff: str = '{"ops":[]}',
) -> None:
    sql(
        """
        INSERT INTO plan_proposals (
          user_id, client_id, plan_id, base_plan_version, diff, reason_key, reason_params,
          status, validator_version, origin
        ) VALUES (
          CAST(:user_id AS uuid), CAST(:client_id AS uuid), CAST(:plan_id AS uuid), 1,
          CAST(:diff AS jsonb), 'weekly_review', '{}'::jsonb,
          CAST(:status AS proposal_status), 'validate.v1', 'coach'
        )
        """,
        {
            "user_id": user_id,
            "client_id": str(uuid.uuid4()),
            "plan_id": plan_id,
            "status": status,
            "diff": diff,
        },
    )


def _cleanup(user_ids: list[str]) -> None:
    for user_id in user_ids:
        sql("DELETE FROM users WHERE id = CAST(:id AS uuid)", {"id": user_id})


def _restore_head() -> None:
    run_alembic("upgrade", "head")


def test_at_most_one_pending_proposal_per_user() -> None:
    user_id = _insert_user()
    plan_id = _insert_plan(user_id)
    try:
        _insert_proposal(user_id, plan_id, status="pending")
        with pytest.raises(IntegrityError) as exc:
            _insert_proposal(user_id, plan_id, status="pending")
        assert "uq_plan_proposals_pending" in str(exc.value.orig) or "uq_plan_proposals_pending" in str(
            exc.value
        )
    finally:
        _cleanup([user_id])


def test_multiple_non_pending_proposals_allowed() -> None:
    user_id = _insert_user()
    plan_id = _insert_plan(user_id)
    try:
        _insert_proposal(user_id, plan_id, status="pending")
        _insert_proposal(user_id, plan_id, status="dismissed")
        _insert_proposal(user_id, plan_id, status="accepted")
        count = sql(
            """
            SELECT COUNT(*) AS n
            FROM plan_proposals
            WHERE user_id = CAST(:user_id AS uuid)
            """,
            {"user_id": user_id},
        )
        assert count[0]["n"] == 3
    finally:
        _cleanup([user_id])


def test_proposal_status_enum_rejects_unknown() -> None:
    user_id = _insert_user()
    plan_id = _insert_plan(user_id)
    try:
        with pytest.raises(IntegrityError):
            sql(
                """
                INSERT INTO plan_proposals (
                  user_id, client_id, plan_id, base_plan_version, diff, reason_key, reason_params,
                  status, validator_version, origin
                ) VALUES (
                  CAST(:user_id AS uuid), CAST(:client_id AS uuid), CAST(:plan_id AS uuid), 1,
                  '[]'::jsonb, 'weekly_review', '{}'::jsonb,
                  'invalid_status', 'validate.v1', 'coach'
                )
                """,
                {
                    "user_id": user_id,
                    "client_id": str(uuid.uuid4()),
                    "plan_id": plan_id,
                },
            )
    finally:
        _cleanup([user_id])


def test_downgrade_drops_slice_e_objects() -> None:
    user_id = _insert_user()
    plan_id = _insert_plan(user_id)
    try:
        _insert_proposal(user_id, plan_id)
        run_alembic("downgrade", "0005_slice_d_food")
        tables = {
            row["table_name"]
            for row in sql(
                """
                SELECT table_name FROM information_schema.tables
                WHERE table_schema = 'public' AND table_name = 'plan_proposals'
                """
            )
        }
        assert tables == set()
        enums = {
            row["typname"]
            for row in sql(
                """
                SELECT typname FROM pg_type
                WHERE typname = 'proposal_status'
                """
            )
        }
        assert enums == set()
    finally:
        _restore_head()
        _cleanup([user_id])
