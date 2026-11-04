"""Alembic 0004 upgrade/downgrade and Slice C constraints (TRD §13.2)."""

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
    email = f"migrate-0004-{uuid.uuid4().hex[:8]}@example.com"
    sql(
        """
        INSERT INTO users (id, identifier, identifier_type, status)
        VALUES (CAST(:id AS uuid), :email, 'email', 'active')
        """,
        {"id": user_id, "email": email},
    )
    sql(
        """
        INSERT INTO notification_preferences (user_id)
        VALUES (CAST(:id AS uuid))
        """,
        {"id": user_id},
    )
    return user_id


def _cleanup(user_ids: list[str]) -> None:
    for user_id in user_ids:
        sql("DELETE FROM users WHERE id = CAST(:id AS uuid)", {"id": user_id})


def _restore_head() -> None:
    run_alembic("upgrade", "head")


def test_upgrade_backfills_pain_reported_false() -> None:
    run_alembic("downgrade", "0003_slice_b_plan")
    user_id = _insert_user()
    client_id = str(uuid.uuid4())
    try:
        sql(
            """
            INSERT INTO daily_checkins (
              user_id, client_id, date, energy, mood, soreness, updated_at
            ) VALUES (
              CAST(:user_id AS uuid), CAST(:client_id AS uuid), DATE '2026-10-21',
              7, 7, 3, now()
            )
            """,
            {"user_id": user_id, "client_id": client_id},
        )
        run_alembic("upgrade", "0004_slice_c_today")
        rows = sql(
            """
            SELECT pain_reported
            FROM daily_checkins
            WHERE user_id = CAST(:user_id AS uuid) AND client_id = CAST(:client_id AS uuid)
            """,
            {"user_id": user_id, "client_id": client_id},
        )
        assert len(rows) == 1
        assert rows[0]["pain_reported"] is False
    finally:
        _restore_head()
        _cleanup([user_id])


def test_notification_preference_defaults() -> None:
    user_id = _insert_user()
    try:
        rows = sql(
            """
            SELECT session_reminder_enabled, food_reminder_enabled, proposal_ready_enabled,
                   red_band_alert_enabled, green_band_alert_enabled, band_alerts_enabled
            FROM notification_preferences
            WHERE user_id = CAST(:user_id AS uuid)
            """,
            {"user_id": user_id},
        )
        assert len(rows) == 1
        row = rows[0]
        assert row["session_reminder_enabled"] is True
        assert row["food_reminder_enabled"] is False
        assert row["proposal_ready_enabled"] is True
        assert row["red_band_alert_enabled"] is True
        assert row["green_band_alert_enabled"] is True
        assert row["band_alerts_enabled"] is True
    finally:
        _cleanup([user_id])


def test_unique_pain_areas_client_id() -> None:
    user_id = _insert_user()
    client_id = str(uuid.uuid4())
    blob = b"\x01" + b"\x00" * 12 + b"\x00" * 16
    try:
        sql(
            """
            INSERT INTO pain_areas (
              user_id, client_id, area_ciphertext, encryption_key_id,
              reported_on, updated_at
            ) VALUES (
              CAST(:user_id AS uuid), CAST(:client_id AS uuid), :blob, 'test-key',
              DATE '2026-10-21', now()
            )
            """,
            {"user_id": user_id, "client_id": client_id, "blob": blob},
        )
        with pytest.raises(IntegrityError) as exc:
            sql(
                """
                INSERT INTO pain_areas (
                  user_id, client_id, area_ciphertext, encryption_key_id,
                  reported_on, updated_at
                ) VALUES (
                  CAST(:user_id AS uuid), CAST(:client_id AS uuid), :blob, 'test-key',
                  DATE '2026-10-22', now()
                )
                """,
                {"user_id": user_id, "client_id": client_id, "blob": blob},
            )
        assert "uq_pain_areas_client" in str(exc.value.orig) or "uq_pain_areas_client" in str(
            exc.value
        )
    finally:
        _cleanup([user_id])


def test_downgrade_drops_slice_c_objects() -> None:
    user_id = _insert_user()
    client_id = str(uuid.uuid4())
    try:
        sql(
            """
            INSERT INTO pain_areas (
              user_id, client_id, area_ciphertext, encryption_key_id,
              reported_on, updated_at
            ) VALUES (
              CAST(:user_id AS uuid), CAST(:client_id AS uuid), :blob, 'test-key',
              DATE '2026-10-21', now()
            )
            """,
            {"user_id": user_id, "client_id": client_id, "blob": b"\x01\x00"},
        )
        run_alembic("downgrade", "0003_slice_b_plan")
        tables = {
            row["table_name"]
            for row in sql(
                """
                SELECT table_name FROM information_schema.tables
                WHERE table_schema = 'public' AND table_name = 'pain_areas'
                """
            )
        }
        assert tables == set()
        checkin_cols = {
            row["column_name"]
            for row in sql(
                """
                SELECT column_name FROM information_schema.columns
                WHERE table_schema = 'public' AND table_name = 'daily_checkins'
                  AND column_name = 'pain_reported'
                """
            )
        }
        assert checkin_cols == set()
        notif_cols = {
            row["column_name"]
            for row in sql(
                """
                SELECT column_name FROM information_schema.columns
                WHERE table_schema = 'public' AND table_name = 'notification_preferences'
                  AND column_name IN (
                    'session_reminder_enabled', 'food_reminder_enabled',
                    'proposal_ready_enabled', 'red_band_alert_enabled',
                    'green_band_alert_enabled'
                  )
                """
            )
        }
        assert notif_cols == set()
    finally:
        _restore_head()
        _cleanup([user_id])
