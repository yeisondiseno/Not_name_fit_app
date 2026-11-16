"""v3 Slice 1 — profile units, setup pointers, region_source (TRD §6.8–§6.9).

Adds v3 quantity columns (value + unit), block-setup timestamps and step pointers,
Sleep baseline columns, and nullable `country` with `region_source`. **No `birth_date`
column** (Option B). Backfills profile and `body_weight_logs` from v2 shapes per §6.8.

Downgrade drops only what this revision added. v3-only values in the new columns are
discarded. `country` NULLs are set back to `'CO'` before restoring the v2 default.
"""

from collections.abc import Sequence

from alembic import op

revision: str = "0007_v3_profile_units_setup"
down_revision: str | None = "0006_slice_e_proposals"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # 1. v3 enum types (§5.1)
    op.execute("CREATE TYPE unit_system AS ENUM ('imperial', 'metric')")
    op.execute("CREATE TYPE weight_unit AS ENUM ('kg', 'lb')")
    op.execute("CREATE TYPE height_unit AS ENUM ('cm', 'in')")
    op.execute("CREATE TYPE training_place AS ENUM ('gym', 'home')")

    # 2. user_profiles — expand (§6.9.1)
    op.execute(
        """
        ALTER TABLE user_profiles
          ADD COLUMN region_source              TEXT,
          ADD COLUMN unit_system                unit_system NOT NULL DEFAULT 'metric',
          ADD COLUMN weight_value               NUMERIC(6, 1),
          ADD COLUMN weight_unit                weight_unit,
          ADD COLUMN height_value               NUMERIC(5, 1),
          ADD COLUMN height_unit                height_unit,
          ADD COLUMN training_place             training_place,
          ADD COLUMN training_setup_completed_at  TIMESTAMPTZ,
          ADD COLUMN food_setup_completed_at      TIMESTAMPTZ,
          ADD COLUMN sleep_setup_completed_at     TIMESTAMPTZ,
          ADD COLUMN training_setup_step        SMALLINT NOT NULL DEFAULT 0,
          ADD COLUMN food_setup_step            SMALLINT NOT NULL DEFAULT 0,
          ADD COLUMN sleep_setup_step           SMALLINT NOT NULL DEFAULT 0,
          ADD COLUMN usual_bedtime              TIME,
          ADD COLUMN usual_wake_time            TIME,
          ADD COLUMN sleep_quality_baseline     SMALLINT
        """
    )

    op.execute("ALTER TABLE user_profiles ALTER COLUMN country DROP DEFAULT")
    op.execute("ALTER TABLE user_profiles ALTER COLUMN country DROP NOT NULL")

    op.execute(
        """
        ALTER TABLE user_profiles
          ADD CONSTRAINT ck_user_profiles_region_source
            CHECK (region_source IS NULL OR region_source IN ('device', 'legacy_default')),
          ADD CONSTRAINT ck_user_profiles_weight_pair
            CHECK ((weight_value IS NULL) = (weight_unit IS NULL)),
          ADD CONSTRAINT ck_user_profiles_height_pair
            CHECK ((height_value IS NULL) = (height_unit IS NULL)),
          ADD CONSTRAINT ck_user_profiles_weight_v3
            CHECK (
              (weight_value IS NULL AND weight_unit IS NULL)
              OR (
                weight_unit = 'kg'
                AND weight_value BETWEEN 30.0 AND 250.0
              )
              OR (
                weight_unit = 'lb'
                AND weight_value BETWEEN 66.2 AND 551.1
              )
            ),
          ADD CONSTRAINT ck_user_profiles_height_v3
            CHECK (
              (height_value IS NULL AND height_unit IS NULL)
              OR (
                height_unit = 'cm'
                AND height_value BETWEEN 120 AND 230
              )
              OR (
                height_unit = 'in'
                AND height_value BETWEEN 48 AND 90
              )
            ),
          ADD CONSTRAINT ck_user_profiles_setup_steps
            CHECK (
              training_setup_step BETWEEN 0 AND 12
              AND food_setup_step BETWEEN 0 AND 12
              AND sleep_setup_step BETWEEN 0 AND 12
            ),
          ADD CONSTRAINT ck_user_profiles_sleep_quality_baseline
            CHECK (
              sleep_quality_baseline IS NULL
              OR sleep_quality_baseline BETWEEN 1 AND 5
            )
        """
    )

    # 3. body_weight_logs — expand (§6.11.5 / §7.9.6)
    op.execute(
        """
        ALTER TABLE body_weight_logs
          ADD COLUMN weight_value NUMERIC(6, 1),
          ADD COLUMN weight_unit  weight_unit
        """
    )
    op.execute(
        """
        ALTER TABLE body_weight_logs
          ADD CONSTRAINT ck_body_weight_logs_weight_pair
            CHECK ((weight_value IS NULL) = (weight_unit IS NULL)),
          ADD CONSTRAINT ck_body_weight_logs_weight_v3
            CHECK (
              (weight_value IS NULL AND weight_unit IS NULL)
              OR (
                weight_unit = 'kg'
                AND weight_value BETWEEN 30.0 AND 250.0
              )
              OR (
                weight_unit = 'lb'
                AND weight_value BETWEEN 66.2 AND 551.1
              )
            )
        """
    )

    # 4. Backfills (TRD §6.8 — profile slice only; inventory is `0008`)
    op.execute(
        """
        UPDATE user_profiles
        SET region_source = 'legacy_default'
        WHERE region_source IS NULL
        """
    )

    op.execute(
        """
        UPDATE user_profiles
        SET
          weight_value = weight_kg,
          weight_unit = 'kg'
        WHERE weight_kg IS NOT NULL
          AND weight_value IS NULL
        """
    )

    op.execute(
        """
        UPDATE user_profiles
        SET
          height_value = height_cm::numeric(5, 1),
          height_unit = 'cm'
        WHERE height_cm IS NOT NULL
          AND height_value IS NULL
        """
    )

    op.execute(
        """
        UPDATE user_profiles
        SET training_place = CASE equipment::text
          WHEN 'full_gym'       THEN 'gym'::training_place
          WHEN 'home_dumbbells' THEN 'home'::training_place
          WHEN 'bodyweight'     THEN 'home'::training_place
          ELSE NULL
        END
        WHERE equipment IS NOT NULL
          AND training_place IS NULL
        """
    )

    op.execute(
        """
        UPDATE user_profiles AS up
        SET training_setup_completed_at = up.onboarding_completed_at
        WHERE up.onboarding_completed_at IS NOT NULL
          AND up.equipment = 'full_gym'
          AND up.training_setup_completed_at IS NULL
          AND EXISTS (
            SELECT 1
            FROM training_plans AS tp
            WHERE tp.user_id = up.user_id
              AND tp.status = 'active'
              AND tp.deleted_at IS NULL
          )
        """
    )

    op.execute(
        """
        UPDATE user_profiles
        SET sleep_setup_completed_at = onboarding_completed_at
        WHERE onboarding_completed_at IS NOT NULL
          AND onboarding_variant = 'full'
          AND sleep_setup_completed_at IS NULL
        """
    )

    # food_setup_completed_at: intentionally NULL for all existing users (§6.8, T17)

    op.execute(
        """
        UPDATE body_weight_logs
        SET
          weight_value = weight_kg,
          weight_unit = 'kg'
        WHERE weight_value IS NULL
        """
    )

    op.execute(
        """
        ALTER TABLE user_profiles
          DROP CONSTRAINT IF EXISTS ck_user_profiles_onboarding_variant
        """
    )
    op.execute(
        """
        ALTER TABLE user_profiles
          ADD CONSTRAINT ck_user_profiles_onboarding_variant
            CHECK (onboarding_variant IN ('full', 'short', 'v3'))
        """
    )


def downgrade() -> None:
    op.execute(
        """
        ALTER TABLE body_weight_logs
          DROP CONSTRAINT IF EXISTS ck_body_weight_logs_weight_v3,
          DROP CONSTRAINT IF EXISTS ck_body_weight_logs_weight_pair,
          DROP COLUMN IF EXISTS weight_unit,
          DROP COLUMN IF EXISTS weight_value
        """
    )

    op.execute(
        """
        UPDATE user_profiles
        SET country = 'CO'
        WHERE country IS NULL
        """
    )
    op.execute("ALTER TABLE user_profiles ALTER COLUMN country SET DEFAULT 'CO'")
    op.execute("ALTER TABLE user_profiles ALTER COLUMN country SET NOT NULL")

    op.execute(
        """
        ALTER TABLE user_profiles
          DROP CONSTRAINT IF EXISTS ck_user_profiles_sleep_quality_baseline,
          DROP CONSTRAINT IF EXISTS ck_user_profiles_setup_steps,
          DROP CONSTRAINT IF EXISTS ck_user_profiles_height_v3,
          DROP CONSTRAINT IF EXISTS ck_user_profiles_weight_v3,
          DROP CONSTRAINT IF EXISTS ck_user_profiles_height_pair,
          DROP CONSTRAINT IF EXISTS ck_user_profiles_weight_pair,
          DROP CONSTRAINT IF EXISTS ck_user_profiles_region_source,
          DROP COLUMN IF EXISTS sleep_quality_baseline,
          DROP COLUMN IF EXISTS usual_wake_time,
          DROP COLUMN IF EXISTS usual_bedtime,
          DROP COLUMN IF EXISTS sleep_setup_step,
          DROP COLUMN IF EXISTS food_setup_step,
          DROP COLUMN IF EXISTS training_setup_step,
          DROP COLUMN IF EXISTS sleep_setup_completed_at,
          DROP COLUMN IF EXISTS food_setup_completed_at,
          DROP COLUMN IF EXISTS training_setup_completed_at,
          DROP COLUMN IF EXISTS training_place,
          DROP COLUMN IF EXISTS height_unit,
          DROP COLUMN IF EXISTS height_value,
          DROP COLUMN IF EXISTS weight_unit,
          DROP COLUMN IF EXISTS weight_value,
          DROP COLUMN IF EXISTS unit_system,
          DROP COLUMN IF EXISTS region_source
        """
    )

    op.execute("DROP TYPE IF EXISTS training_place")
    op.execute("DROP TYPE IF EXISTS height_unit")
    op.execute("DROP TYPE IF EXISTS weight_unit")
    op.execute("DROP TYPE IF EXISTS unit_system")