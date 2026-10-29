"""Shared validation constants (TRD §7.3 / §7.10).

Twin of `front/src/onboarding/limits.ts`; both test suites assert these literal values.
"""

from typing import Final

BIRTH_YEAR_MIN: Final = 1920  # max is the current UTC year
MIN_AGE_YEARS: Final = 18

SEX_OPTIONS: Final = ("female", "male", "prefer_not_to_say")

WEIGHT_KG_MIN: Final = 30.0
WEIGHT_KG_MAX: Final = 250.0
WEIGHT_KG_DECIMALS: Final = 1

HEIGHT_CM_MIN: Final = 120
HEIGHT_CM_MAX: Final = 230

GOAL_OPTIONS: Final = ("build_muscle", "recomposition", "fat_loss", "health", "performance")
TRAINING_EXPERIENCE_OPTIONS: Final = ("novice", "intermediate", "advanced")

DAYS_PER_WEEK_MIN: Final = 2
DAYS_PER_WEEK_MAX: Final = 6
SESSION_MINUTES_OPTIONS: Final = (30, 45, 60, 75)
EQUIPMENT_OPTIONS: Final = ("full_gym", "home_dumbbells", "bodyweight")

RECURRING_ACTIVITIES_MAX: Final = 4
ACTIVITY_KIND_OPTIONS: Final = ("running", "team_sport", "crossfit", "physical_job")
ACTIVITY_EFFORT_OPTIONS: Final = ("easy", "moderate", "hard")
ACTIVITY_MINUTES_MIN: Final = 10
ACTIVITY_MINUTES_MAX: Final = 720

WEEKDAY_MIN: Final = 1  # ISO, 1 = Monday
WEEKDAY_MAX: Final = 7

SLEEP_BASELINE_HOURS_MIN: Final = 5.0
SLEEP_BASELINE_HOURS_MAX: Final = 10.0
SLEEP_BASELINE_HOURS_STEP: Final = 0.5
