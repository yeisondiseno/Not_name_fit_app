"""Slice C — pain areas, check-in pain flag, notification prefs (TRD v2 §13.2).

Creates `pain_areas` (special-category; `area_ciphertext` is an AES-256-GCM envelope
at application level, TRD §8). Plaintext **active** row semantics:
`cleared_on IS NULL AND deleted_at IS NULL` (no generated column).

Extends `daily_checkins.pain_reported` (plaintext yes/no only).

Extends `notification_preferences` with granular toggles (FR-C11). Legacy
`band_alerts_enabled` is kept for backward compatibility; new
`red_band_alert_enabled` / `green_band_alert_enabled` are the granular split.

Downgrade is LOSSY: drops all `pain_areas` rows and removes Slice C columns from
`daily_checkins` and `notification_preferences`.
"""

from collections.abc import Sequence

from alembic import op

revision: str = "0004_slice_c_today"
down_revision: str | None = "0003_slice_b_plan"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute(
        """
        CREATE TABLE pain_areas (
          id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id                  UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          client_id                UUID NOT NULL,
          area_ciphertext          BYTEA NOT NULL,
          encryption_key_id        TEXT NOT NULL,
          reported_on              DATE NOT NULL,
          cleared_on               DATE,
          evaluation_prompted_at   TIMESTAMPTZ,
          updated_at               TIMESTAMPTZ NOT NULL,
          server_updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
          created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
          deleted_at               TIMESTAMPTZ
        )
        """
    )
    op.execute(
        "COMMENT ON TABLE pain_areas IS "
        "'Active pain area: cleared_on IS NULL AND deleted_at IS NULL'"
    )
    op.execute(
        "CREATE UNIQUE INDEX uq_pain_areas_client ON pain_areas (user_id, client_id)"
    )
    op.execute(
        "CREATE INDEX ix_pain_areas_pull ON pain_areas (user_id, server_updated_at)"
    )

    op.execute(
        """
        ALTER TABLE daily_checkins
        ADD COLUMN pain_reported BOOLEAN NOT NULL DEFAULT false
        """
    )

    op.execute(
        """
        ALTER TABLE notification_preferences
        ADD COLUMN session_reminder_enabled BOOLEAN NOT NULL DEFAULT true,
        ADD COLUMN food_reminder_enabled BOOLEAN NOT NULL DEFAULT false,
        ADD COLUMN proposal_ready_enabled BOOLEAN NOT NULL DEFAULT true,
        ADD COLUMN red_band_alert_enabled BOOLEAN NOT NULL DEFAULT true,
        ADD COLUMN green_band_alert_enabled BOOLEAN NOT NULL DEFAULT true
        """
    )


def downgrade() -> None:
    op.execute(
        """
        ALTER TABLE notification_preferences
        DROP COLUMN IF EXISTS green_band_alert_enabled,
        DROP COLUMN IF EXISTS red_band_alert_enabled,
        DROP COLUMN IF EXISTS proposal_ready_enabled,
        DROP COLUMN IF EXISTS food_reminder_enabled,
        DROP COLUMN IF EXISTS session_reminder_enabled
        """
    )
    op.execute("ALTER TABLE daily_checkins DROP COLUMN IF EXISTS pain_reported")
    op.execute("DROP TABLE IF EXISTS pain_areas")
