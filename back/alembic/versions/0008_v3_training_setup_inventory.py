"""v3 Slice 2 — equipment inventory and screening provenance (TRD §6.10).

Creates `equipment_inventories`, adds `health_screenings.answered_in`, and backfills
inventory rows from legacy `user_profiles.equipment`. Downgrade drops only what this
revision added (v3-only inventory documents are lost).
"""

from collections.abc import Sequence

from alembic import op

revision: str = "0008_v3_training_setup_inventory"
down_revision: str | None = "0007_v3_profile_units_setup"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

_EMPTY_HOME_ITEMS = """
'{
  "schema": "equipment_inventory.v1",
  "bodyweight": true,
  "bands": [],
  "dumbbells": null,
  "kettlebells": null,
  "barbell": null,
  "bench": false,
  "pull_up_bar": false,
  "chair_or_step": false,
  "sturdy_table": false
}'::jsonb
"""

_BODYWEIGHT_ITEMS = _EMPTY_HOME_ITEMS

_DUMBBELL_UNKNOWN_ITEMS = """
'{
  "schema": "equipment_inventory.v1",
  "bodyweight": true,
  "bands": [],
  "dumbbells": {"weights": [], "pairs": true},
  "kettlebells": null,
  "barbell": null,
  "bench": false,
  "pull_up_bar": false,
  "chair_or_step": false,
  "sturdy_table": false
}'::jsonb
"""


def upgrade() -> None:
    op.execute("CREATE TYPE equipment_package AS ENUM ('full_gym')")

    op.execute(
        """
        CREATE TABLE equipment_inventories (
          user_id           UUID PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
          client_id         UUID NOT NULL,
          place             training_place NOT NULL,
          package           equipment_package,
          items             JSONB NOT NULL,
          weights_known     BOOLEAN NOT NULL DEFAULT true,
          source            TEXT NOT NULL,
          revision          INTEGER NOT NULL DEFAULT 1,
          updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
          server_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
          CONSTRAINT ck_equipment_inventories_source
            CHECK (source IN ('user', 'migrated_v2')),
          CONSTRAINT ck_equipment_inventories_items_object
            CHECK (jsonb_typeof(items) = 'object'),
          CONSTRAINT ck_equipment_inventories_items_size
            CHECK (pg_column_size(items) <= 4096),
          CONSTRAINT ck_equipment_inventories_package_gym
            CHECK (
              (package IS NULL)
              OR (package = 'full_gym' AND place = 'gym')
            )
        )
        """
    )

    op.execute(
        """
        CREATE INDEX ix_equipment_inventories_server_updated
          ON equipment_inventories (server_updated_at)
        """
    )

    op.execute(
        """
        ALTER TABLE health_screenings
          ADD COLUMN answered_in TEXT NOT NULL DEFAULT 'onboarding_v2'
        """
    )
    op.execute(
        """
        ALTER TABLE health_screenings
          ADD CONSTRAINT ck_health_screenings_answered_in
            CHECK (answered_in IN ('training', 'food', 'onboarding_v2'))
        """
    )

    op.execute(
        f"""
        INSERT INTO equipment_inventories (
          user_id,
          client_id,
          place,
          package,
          items,
          weights_known,
          source,
          revision,
          updated_at,
          server_updated_at,
          created_at
        )
        SELECT
          up.user_id,
          gen_random_uuid(),
          COALESCE(
            up.training_place,
            CASE up.equipment::text
              WHEN 'full_gym'       THEN 'gym'::training_place
              WHEN 'home_dumbbells' THEN 'home'::training_place
              WHEN 'bodyweight'     THEN 'home'::training_place
            END
          ),
          CASE
            WHEN up.equipment = 'full_gym' THEN 'full_gym'::equipment_package
            ELSE NULL
          END,
          CASE up.equipment::text
            WHEN 'full_gym'       THEN {_EMPTY_HOME_ITEMS}
            WHEN 'home_dumbbells' THEN {_DUMBBELL_UNKNOWN_ITEMS}
            WHEN 'bodyweight'     THEN {_BODYWEIGHT_ITEMS}
          END,
          CASE up.equipment::text
            WHEN 'home_dumbbells' THEN false
            ELSE true
          END,
          'migrated_v2',
          1,
          now(),
          now(),
          now()
        FROM user_profiles AS up
        WHERE up.equipment IS NOT NULL
          AND COALESCE(
            up.training_place::text,
            CASE up.equipment::text
              WHEN 'full_gym'       THEN 'gym'
              WHEN 'home_dumbbells' THEN 'home'
              WHEN 'bodyweight'     THEN 'home'
            END
          ) IS NOT NULL
        ON CONFLICT DO NOTHING
        """
    )

    op.execute(
        """
        UPDATE health_screenings
        SET answered_in = 'onboarding_v2'
        WHERE answered_in IS DISTINCT FROM 'onboarding_v2'
        """
    )


def downgrade() -> None:
    op.execute(
        """
        ALTER TABLE health_screenings
          DROP CONSTRAINT IF EXISTS ck_health_screenings_answered_in,
          DROP COLUMN IF EXISTS answered_in
        """
    )
    op.execute("DROP TABLE IF EXISTS equipment_inventories")
    op.execute("DROP TYPE IF EXISTS equipment_package")