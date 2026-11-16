/** Bundled flag defaults — must stay identical to `back/app/modules/config/flags.py`. */

export const FLAGS_VERSION = "2026-11-16.1";

export const DEFAULT_FLAGS = {
  analytics_enabled: true,
  v3_onboarding_minimal: true,
  v3_training_setup: true,
  v3_today_routine: true,
  v3_guided_session: true,
  v3_mesocycle_closing: true,
  v3_food_setup: true,
  v3_sleep_setup: true,
  analytics_us_enabled: true,
  sex_prefer_not_to_say: false,
} as const;

export type FlagName = keyof typeof DEFAULT_FLAGS;
export type FlagMap = Record<FlagName, boolean>;