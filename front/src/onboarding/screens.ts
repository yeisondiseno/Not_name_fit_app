// Types
import type { OnboardingStackParamList } from "@/navigation/types";
import type { OnboardingVariant } from "@/domain/types";

export const SCREEN_CONSENT = 0;
export const SCREEN_ABOUT_YOU = 1;
export const SCREEN_HEALTH_CHECK = 2;
export const SCREEN_BODY = 3;
export const SCREEN_GOAL = 4;
export const SCREEN_WEEK = 5;
export const SCREEN_SLEEP = 6;
export const SCREEN_REVEAL = 7;

export const SCREENS_BY_VARIANT: Record<OnboardingVariant, readonly number[]> = {
  full: [0, 1, 2, 3, 4, 5, 6, 7],
  short: [0, 1, 2, 4, 5, 7],
  v3: [0, 1],
};

export const PATCHABLE_SCREENS = new Set([1, 3, 4, 5, 6]);

export const SCREEN_ROUTE = {
  0: "Consent",
  1: "AboutYou",
  2: "HealthCheck",
  3: "Body",
  4: "Goal",
  5: "Week",
  6: "SleepBaseline",
  7: "PlanReveal",
} as const satisfies Record<number, keyof OnboardingStackParamList>;

export type OnboardingRouteName = (typeof SCREEN_ROUTE)[keyof typeof SCREEN_ROUTE];

export const screensFor = (variant: OnboardingVariant): readonly number[] =>
  SCREENS_BY_VARIANT[variant] ?? SCREENS_BY_VARIANT.full;

export const variantForFlag = (
  onboardingBodySleep: boolean,
  v3Minimal = false,
): OnboardingVariant => {
  if (v3Minimal) return "v3";
  return onboardingBodySleep ? "full" : "short";
};

export const nextEnabledScreenAfter = (screen: number, screens: readonly number[]): number => {
  const next = screens.find((candidate) => candidate > screen);
  return next ?? screens[screens.length - 1] ?? screen;
};

export const routeForStep = (
  step: number,
  screens: readonly number[],
): OnboardingRouteName => {
  const screen = screens.find((id) => id >= step) ?? screens[screens.length - 1] ?? 0;
  return SCREEN_ROUTE[screen as keyof typeof SCREEN_ROUTE];
};

export const questionScreens = (screens: readonly number[]): number[] =>
  screens.filter((id) => id !== SCREEN_CONSENT && id !== SCREEN_REVEAL);

export const progressForScreen = (
  screen: number,
  screens: readonly number[],
): { n: number; nTotal: number } => {
  const questions = questionScreens(screens);
  const nTotal = questions.length;
  if (screen === SCREEN_CONSENT) {
    return { n: 0, nTotal };
  }
  if (screen === SCREEN_REVEAL) {
    return { n: nTotal, nTotal };
  }
  const index = questions.indexOf(screen);
  return { n: index >= 0 ? index + 1 : 0, nTotal };
};

/** Test helper: English "n of N" (UI uses i18n). */
export const progressLabel = (screen: number, screens: readonly number[]): string => {
  const { n, nTotal } = progressForScreen(screen, screens);
  return `${n} of ${nTotal}`;
};
