/** Shared validation constants (TRD §7.3 / §7.10). Twin of `back/app/modules/onboarding/domain/limits.py`. */

export const BIRTH_YEAR_MIN = 1920;
export const MIN_AGE_YEARS = 18;

export const SEX_OPTIONS = ["female", "male", "prefer_not_to_say"] as const;

export const WEIGHT_KG_MIN = 30.0;
export const WEIGHT_KG_MAX = 250.0;
export const WEIGHT_KG_DECIMALS = 1;

export const HEIGHT_CM_MIN = 120;
export const HEIGHT_CM_MAX = 230;

export const GOAL_OPTIONS = [
  "build_muscle",
  "recomposition",
  "fat_loss",
  "health",
  "performance",
] as const;
export const TRAINING_EXPERIENCE_OPTIONS = ["novice", "intermediate", "advanced"] as const;

export const DAYS_PER_WEEK_MIN = 2;
export const DAYS_PER_WEEK_MAX = 6;
/** Test / v3 training setup cap (TRD §7.17). */
export const DAYS_PER_WEEK_MAX_V3_TEST = 4;
export const SESSION_MINUTES_OPTIONS = [30, 45, 60, 75] as const;
export const EQUIPMENT_OPTIONS = ["full_gym", "home_dumbbells", "bodyweight"] as const;

export const RECURRING_ACTIVITIES_MAX = 4;
export const ACTIVITY_KIND_OPTIONS = ["running", "team_sport", "crossfit", "physical_job"] as const;
export const ACTIVITY_EFFORT_OPTIONS = ["easy", "moderate", "hard"] as const;
export const ACTIVITY_MINUTES_MIN = 10;
export const ACTIVITY_MINUTES_MAX = 720;

export const WEEKDAY_MIN = 1;
export const WEEKDAY_MAX = 7;

export const SLEEP_BASELINE_HOURS_MIN = 5.0;
export const SLEEP_BASELINE_HOURS_MAX = 10.0;
export const SLEEP_BASELINE_HOURS_STEP = 0.5;

export const WEIGHT_KG_DEFAULT = 70.0;
export const WEIGHT_KG_STEP = 0.5;
export const HEIGHT_CM_DEFAULT = 170;
export const HEIGHT_CM_STEP = 1;
export const BIRTH_YEAR_DEFAULT_OFFSET = 30;

export const POLICY_VERSION = "2026-10";
export const FLOW_VERSION = "v2";
export const CLEARANCE_WORDING_VERSION = "clearance.v1";
