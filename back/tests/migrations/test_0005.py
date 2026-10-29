"""Alembic 0005 upgrade/downgrade and Slice D constraints (TRD §13.3)."""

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


def _insert_user_with_profile() -> str:
    user_id = str(uuid.uuid4())
    email = f"migrate-0005-{uuid.uuid4().hex[:8]}@example.com"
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
    return user_id


def _cleanup(user_ids: list[str]) -> None:
    for user_id in user_ids:
        sql("DELETE FROM users WHERE id = CAST(:id AS uuid)", {"id": user_id})


def _restore_head() -> None:
    run_alembic("upgrade", "head")


def test_profile_guardrail_columns_nullable() -> None:
    user_id = _insert_user_with_profile()
    try:
        rows = sql(
            """
            SELECT weight_tracking_locked_at, guardrail_reason_ciphertext,
                   guardrail_reason_encryption_key_id
            FROM user_profiles
            WHERE user_id = CAST(:id AS uuid)
            """,
            {"id": user_id},
        )
        assert len(rows) == 1
        assert rows[0]["weight_tracking_locked_at"] is None
        assert rows[0]["guardrail_reason_ciphertext"] is None
        assert rows[0]["guardrail_reason_encryption_key_id"] is None
    finally:
        _cleanup([user_id])


def test_guardrail_envelope_pair_constraint() -> None:
    user_id = _insert_user_with_profile()
    blob = b"\x01" + b"\x00" * 12 + b"\x00" * 16
    try:
        with pytest.raises(IntegrityError):
            sql(
                """
                UPDATE user_profiles
                SET guardrail_reason_ciphertext = :blob
                WHERE user_id = CAST(:id AS uuid)
                """,
                {"id": user_id, "blob": blob},
            )
    finally:
        _cleanup([user_id])


def test_unique_body_weight_logs_client_id() -> None:
    user_id = _insert_user_with_profile()
    client_id = str(uuid.uuid4())
    try:
        sql(
            """
            INSERT INTO body_weight_logs (
              user_id, client_id, measured_on, weight_kg, updated_at
            ) VALUES (
              CAST(:user_id AS uuid), CAST(:client_id AS uuid), DATE '2026-10-21',
              72.5, now()
            )
            """,
            {"user_id": user_id, "client_id": client_id},
        )
        with pytest.raises(IntegrityError) as exc:
            sql(
                """
                INSERT INTO body_weight_logs (
                  user_id, client_id, measured_on, weight_kg, updated_at
                ) VALUES (
                  CAST(:user_id AS uuid), CAST(:client_id AS uuid), DATE '2026-10-22',
                  73.0, now()
                )
                """,
                {"user_id": user_id, "client_id": client_id},
            )
        assert "uq_body_weight_logs_client" in str(exc.value.orig) or "uq_body_weight_logs_client" in str(
            exc.value
        )
    finally:
        _cleanup([user_id])


def test_unique_body_weight_logs_day() -> None:
    user_id = _insert_user_with_profile()
    try:
        sql(
            """
            INSERT INTO body_weight_logs (
              user_id, client_id, measured_on, weight_kg, updated_at
            ) VALUES (
              CAST(:user_id AS uuid), CAST(:client_id AS uuid), DATE '2026-10-21',
              72.5, now()
            )
            """,
            {"user_id": user_id, "client_id": str(uuid.uuid4())},
        )
        with pytest.raises(IntegrityError):
            sql(
                """
                INSERT INTO body_weight_logs (
                  user_id, client_id, measured_on, weight_kg, updated_at
                ) VALUES (
                  CAST(:user_id AS uuid), CAST(:client_id AS uuid), DATE '2026-10-21',
                  73.0, now()
                )
                """,
                {"user_id": user_id, "client_id": str(uuid.uuid4())},
            )
    finally:
        _cleanup([user_id])


def test_downgrade_drops_slice_d_objects() -> None:
    user_id = _insert_user_with_profile()
    try:
        sql(
            """
            INSERT INTO body_weight_logs (
              user_id, client_id, measured_on, weight_kg, updated_at
            ) VALUES (
              CAST(:user_id AS uuid), CAST(:client_id AS uuid), DATE '2026-10-21',
              72.5, now()
            )
            """,
            {"user_id": user_id, "client_id": str(uuid.uuid4())},
        )
        run_alembic("downgrade", "0004_slice_c_today")
        tables = {
            row["table_name"]
            for row in sql(
                """
                SELECT table_name FROM information_schema.tables
                WHERE table_schema = 'public' AND table_name = 'body_weight_logs'
                """
            )
        }
        assert tables == set()
        cols = {
            row["column_name"]
            for row in sql(
                """
                SELECT column_name FROM information_schema.columns
                WHERE table_schema = 'public' AND table_name = 'user_profiles'
                  AND column_name IN (
                    'weight_tracking_locked_at', 'guardrail_reason_ciphertext',
                    'guardrail_reason_encryption_key_id'
                  )
                """
            )
        }
        assert cols == set()
    finally:
        _restore_head()
        _cleanup([user_id])
