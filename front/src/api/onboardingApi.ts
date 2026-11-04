// Utils
import { apiRequest } from "@/api/client";

// Types
import type { AccountState, OnboardingVariant, ScreeningStatus } from "@/domain/types";
import type { ProfileV2 } from "@/api/profileApi";

export type OnboardingState = {
  account_state: AccountState;
  analytics_id: string;
  onboarding: {
    flow_version: string;
    variant: OnboardingVariant;
    step: number;
    screens: number[];
    completed_at: string | null;
  };
  consent: {
    accepted: boolean;
    policy_version: string | null;
    age_confirmed: boolean;
  } | null;
  screening: {
    status: ScreeningStatus;
    effective_status: ScreeningStatus;
  } | null;
  profile: ProfileV2 | null;
  server_time: string;
};

export const fetchOnboarding = async (): Promise<OnboardingState> => apiRequest("/onboarding");

export const postConsent = async (body: {
  client_id: string;
  policy_version: string;
  policy_locale: "es" | "en";
  age_confirmed: boolean;
}): Promise<OnboardingState> =>
  apiRequest("/onboarding/consent", {
    method: "POST",
    body: JSON.stringify(body),
  });

export const patchOnboarding = async (body: {
  screen: number;
  values: Record<string, unknown>;
  client_updated_at: string;
}): Promise<OnboardingState> =>
  apiRequest("/onboarding", {
    method: "PATCH",
    body: JSON.stringify(body),
  });

export const completeOnboarding = async (body: {
  training_weekdays?: number[];
  client_completed_at: string;
}): Promise<OnboardingState> =>
  apiRequest("/onboarding/complete", {
    method: "POST",
    body: JSON.stringify(body),
  });
