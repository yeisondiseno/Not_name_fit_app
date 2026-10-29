"""Alembic 0002 upgrade/downgrade and check constraints (TRD §12.1)."""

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

V1_GOALS = ("recover_better", "perform_more", "maintain")
V2_FROM_V1 = {
    "recover_better": "health",
    "perform_more": "performance",
    "maintain": "fat_loss",
}
V1_FROM_V2 = {
    "health": "recover_better",
    "performance": "perform_more",
    "fat_loss": "maintain",
}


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


def _insert_v1_profiles() -> dict[str, str]:
    ids: dict[str, str] = {}
    for goal in V1_GOALS:
        user_id = str(uuid.uuid4())
        email = f"migrate-0002-{goal}-{uuid.uuid4().hex[:8]}@example.com"
        sql(
            """
            INSERT INTO users (id, identifier, identifier_type, status)
            VALUES (CAST(:id AS uuid), :email, 'email', 'active')
            """,
            {"id": user_id, "email": email},
        )
        sql(
            """
            INSERT INTO user_profiles (user_id, goal)
            VALUES (CAST(:id AS uuid), CAST(:goal AS user_goal))
            """,
            {"id": user_id, "goal": goal},
        )
        ids[goal] = user_id
    return ids


def _cleanup(user_ids: list[str]) -> None:
    for user_id in user_ids:
        sql("DELETE FROM users WHERE id = CAST(:id AS uuid)", {"id": user_id})


def _restore_head() -> None:
    run_alembic("upgrade", "head")


def test_upgrade_maps_v1_goals_and_adds_nullable_columns() -> None:
    run_alembic("downgrade", "0001_initial")
    ids = _insert_v1_profiles()
    try:
        run_alembic("upgrade", "0002_slice_a_onboarding")
        rows = {
            row["id"]: row
            for row in sql(
                """
                SELECT u.id::text AS id, p.goal::text AS goal,
                       p.onboarding_step, p.onboarding_variant,
                       p.onboarding_completed_at, p.weight_kg, p.height_cm,
                       p.session_minutes, p.training_weekdays,
                       p.age_confirmed_at, p.blocked_at,
                       p.weight_tracking_enabled, u.analytics_id
                FROM users u
                JOIN user_profiles p ON p.user_id = u.id
                WHERE u.id IN (CAST(:a AS uuid), CAST(:b AS uuid), CAST(:c AS uuid))
                """,
                {
                    "a": ids["recover_better"],
                    "b": ids["perform_more"],
                    "c": ids["maintain"],
                },
            )
        }
        for v1, user_id in ids.items():
            row = rows[user_id]
            assert row["goal"] == V2_FROM_V1[v1]
            assert row["onboarding_step"] == 0
            assert row["onboarding_variant"] == "full"
            assert row["onboarding_completed_at"] is None
            assert row["weight_kg"] is None
            assert row["height_cm"] is None
            assert row["session_minutes"] is None
            assert row["training_weekdays"] is None
            assert row["age_confirmed_at"] is None
            assert row["blocked_at"] is None
            assert row["weight_tracking_enabled"] is False
            assert row["analytics_id"] is not None
    finally:
        _restore_head()
        _cleanup(list(ids.values()))


def test_downgrade_maps_goals_back() -> None:
    run_alembic("downgrade", "0001_initial")
    ids = _insert_v1_profiles()
    try:
        run_alembic("upgrade", "0002_slice_a_onboarding")
        run_alembic("downgrade", "0001_initial")
        rows = sql(
            """
            SELECT user_id::text AS id, goal::text AS goal
            FROM user_profiles
            WHERE user_id IN (CAST(:a AS uuid), CAST(:b AS uuid), CAST(:c AS uuid))
            """,
            {
                "a": ids["recover_better"],
                "b": ids["perform_more"],
                "c": ids["maintain"],
            },
        )
        by_id = {row["id"]: row["goal"] for row in rows}
        # After upgrade+downgrade the original v1 values round-trip.
        for v1, user_id in ids.items():
            assert by_id[user_id] == v1
    finally:
        _restore_head()
        _cleanup(list(ids.values()))


def test_constraints_reject_out_of_range_values() -> None:
    user_id = str(uuid.uuid4())
    email = f"migrate-0002-ck-{uuid.uuid4().hex[:8]}@example.com"
    sql(
        """
        INSERT INTO users (id, identifier, identifier_type, status)
        VALUES (CAST(:id AS uuid), :email, 'email', 'active')
        """,
        {"id": user_id, "email": email},
    )
    sql(
        "INSERT INTO user_profiles (user_id) VALUES (CAST(:id AS uuid))",
        {"id": user_id},
    )
    try:
        cases = [
            ("weight_kg", "29.9", "ck_user_profiles_weight_kg"),
            ("height_cm", "119", "ck_user_profiles_height_cm"),
            ("session_minutes", "20", "ck_user_profiles_session_minutes"),
        ]
        for column, value, constraint in cases:
            with pytest.raises(IntegrityError) as exc:
                sql(
                    f"UPDATE user_profiles SET {column} = {value} WHERE user_id = CAST(:id AS uuid)",
                    {"id": user_id},
                )
            assert constraint in str(exc.value.orig) or constraint in str(exc.value)

        for weekdays in ("ARRAY[0]::SMALLINT[]", "ARRAY[8]::SMALLINT[]"):
            with pytest.raises(IntegrityError) as exc:
                sql(
                    f"UPDATE user_profiles SET training_weekdays = {weekdays} "
                    "WHERE user_id = CAST(:id AS uuid)",
                    {"id": user_id},
                )
            assert "ck_user_profiles_training_weekdays" in str(exc.value.orig) or "training_weekdays" in str(
                exc.value
            )
    finally:
        _cleanup([user_id])
