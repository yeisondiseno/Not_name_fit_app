// Libraries
import { create } from "zustand";

// Types
import type { AppLocale } from "@/i18n";
import type { ColorScheme } from "@/ui/theme/colors";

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
  themeOverride: "system",
  setThemeOverride: (themeOverride) => set({ themeOverride }),
}));

export type UserGoal = "performance" | "health" | "fat_loss";

export type SessionState = {
  userId: string | null;
  clientId: string | null;
  identifier: string | null;
  onboardingComplete: boolean;
  consentGranted: boolean;
  setSession: (payload: Partial<Omit<SessionState, "setSession" | "clearSession">>) => void;
  clearSession: () => void;
};

export const useSessionStore = create<SessionState>((set) => ({
  userId: null,
  clientId: null,
  identifier: null,
  onboardingComplete: false,
  consentGranted: false,
  setSession: (payload) => set((state) => ({ ...state, ...payload })),
  clearSession: () =>
    set({
      userId: null,
      clientId: null,
      identifier: null,
      onboardingComplete: false,
      consentGranted: false,
    }),
}));
