/** Bundled flag defaults — must stay identical to `back/app/modules/config/flags.py`. */

export const FLAGS_VERSION = "2026-11-11.1";

export const DEFAULT_FLAGS = {
  onboarding_body_sleep: true,
  analytics_enabled: true,
  slice_b_guided_plan: true,
  slice_c_today_v2: true,
  slice_d_food_anchors: true,
  slice_e_coach_proposals: true,
  v3_onboarding_minimal: false,
  v3_training_setup: false,
  v3_today_routine: false,
  v3_guided_session: false,
  v3_mesocycle_closing: false,
  v3_food_setup: false,
  v3_sleep_setup: false,
  analytics_us_enabled: true,
  sex_prefer_not_to_say: false,
} as const;

export type FlagName = keyof typeof DEFAULT_FLAGS;
export type FlagMap = Record<FlagName, boolean>;
