// Libraries
import { create } from "zustand";

// Types
import type { AppLocale } from "@/i18n";
import type { ColorScheme } from "@/ui/theme/colors";
import type { AccountState, OnboardingVariant } from "@/domain/types";

type LocaleState = {
  localeOverride: AppLocale | null;
  setLocaleOverride: (locale: AppLocale | null) => void;
};

export const useLocaleStore = create<LocaleState>((set) => ({
  localeOverride: null,
  setLocaleOverride: (localeOverride) => set({ localeOverride }),
}));

type ThemeState = {
  themeOverride: ColorScheme | "system";
  setThemeOverride: (value: ColorScheme | "system") => void;
};

export const useThemeStore = create<ThemeState>((set) => ({
  themeOverride: "dark",
  setThemeOverride: (themeOverride) => set({ themeOverride }),
}));

export type SessionState = {
  userId: string | null;
  clientId: string | null;
  identifier: string | null;
  onboardingComplete: boolean;
  consentGranted: boolean;
  accountState: AccountState;
  onboardingStep: number;
  onboardingVariant: OnboardingVariant;
  analyticsId: string | null;
  trainingSetupStep: number;
  trainingSetupCompletedAt: string | null;
  foodSetupStep: number;
  foodSetupCompletedAt: string | null;
  sleepSetupStep: number;
  sleepSetupCompletedAt: string | null;
  setSession: (payload: Partial<Omit<SessionState, "setSession" | "clearSession">>) => void;
  clearSession: () => void;
};

const emptySession = {
  userId: null,
  clientId: null,
  identifier: null,
  onboardingComplete: false,
  consentGranted: false,
  accountState: "signed_out" as const,
  onboardingStep: 0,
  onboardingVariant: "full" as const,
  analyticsId: null,
  trainingSetupStep: 0,
  trainingSetupCompletedAt: null,
  foodSetupStep: 0,
  foodSetupCompletedAt: null,
  sleepSetupStep: 0,
  sleepSetupCompletedAt: null,
};

export const useSessionStore = create<SessionState>((set) => ({
  ...emptySession,
  setSession: (payload) => set((state) => ({ ...state, ...payload })),
  clearSession: () => set({ ...emptySession }),
}));
