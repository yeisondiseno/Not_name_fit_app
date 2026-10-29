/** Bundled flag defaults — must stay identical to `back/app/modules/config/flags.py`. */

export const FLAGS_VERSION = "2026-10-29.1";

export const DEFAULT_FLAGS = {
  onboarding_body_sleep: true,
  analytics_enabled: true,
  slice_b_guided_plan: false,
  slice_c_today_v2: false,
  slice_d_food_anchors: false,
  slice_e_coach_proposals: false,
} as const;

export type FlagName = keyof typeof DEFAULT_FLAGS;
export type FlagMap = Record<FlagName, boolean>;
