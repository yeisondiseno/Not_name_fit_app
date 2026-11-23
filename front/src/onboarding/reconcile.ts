// Utils
import { fetchOnboarding, type OnboardingState } from "@/api/onboardingApi";
import { fetchCurrentScreening } from "@/api/screeningApi";
import { ApiError } from "@/api/client";
import { isoNow } from "@/db/database";
import { getActiveUser, updateUserProfile } from "@/repositories/userRepository";
import { flushOutbox } from "@/onboarding/outbox";
import { listOutbox } from "@/onboarding/onboardingRepository";
import { saveCurrentScreening } from "@/screening/screeningStore";
import { markAnalyticsReady, markBlocked } from "@/analytics/events";
import { useSessionStore } from "@/stores/appStores";
import { useFeedbackStore } from "@/stores/feedbackStore";
import { reconcileWith as reconcileWithCore } from "@/onboarding/reconcileCore";

export type ReconcileDeps = {
  flush: () => Promise<unknown>;
  pull: () => Promise<OnboardingState>;
  listPending: () => Promise<{ attempts: number }[]>;
  apply: (state: OnboardingState) => Promise<void>;
};

export const reconcileWith = reconcileWithCore<OnboardingState>;

export const applyOnboardingState = async (state: OnboardingState): Promise<void> => {
  const user = await getActiveUser();
  if (!user) {
    return;
  }
  const previousStep = user.onboardingStep;
  const profile = state.profile;
  const completed = Boolean(state.onboarding.completed_at);
  const updated = await updateUserProfile(user.id, {
    accountState: state.account_state,
    onboardingStep: state.onboarding.step,
    onboardingVariant: state.onboarding.variant,
    onboardingCompletedAt: state.onboarding.completed_at,
    onboardingComplete: completed,
    analyticsId: state.analytics_id,
    consentGrantedAt: state.consent?.accepted ? isoNow() : user.consentGrantedAt,
    profileJson: profile ? JSON.stringify(profile) : user.profileJson,
    serverFetchedAt: state.server_time,
    goal: profile?.goal ?? user.goal,
    trainingDaysPerWeek: profile?.days_per_week ?? user.trainingDaysPerWeek,
    targetSleepHours: profile?.sleep_baseline_hours ?? user.targetSleepHours,
  });

  useSessionStore.getState().setSession({
    userId: updated.id,
    clientId: updated.clientId,
    identifier: updated.identifier,
    accountState: updated.accountState,
    onboardingStep: updated.onboardingStep,
    onboardingVariant: updated.onboardingVariant,
    analyticsId: updated.analyticsId,
    onboardingComplete: updated.onboardingComplete,
    consentGranted: Boolean(updated.consentGrantedAt),
  });

  if (state.account_state === "blocked") {
    markBlocked();
  } else if (state.analytics_id) {
    markAnalyticsReady(state.analytics_id, updated.locale, state.onboarding.flow_version);
  }

  if (
    state.account_state === "onboarding" &&
    state.onboarding.step < previousStep
  ) {
    useFeedbackStore.getState().showSnackbar({
      tone: "info",
      messageKey: "onboarding:confirmAnswer",
    });
  }

  if (state.screening) {
    try {
      const current = await fetchCurrentScreening();
      await saveCurrentScreening({
        status: current.status,
        effective_status: current.effective_status,
        flagged_questions: current.flagged_questions,
        requires_obstetric_clearance: current.requires_obstetric_clearance,
      });
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 404)) {
        await saveCurrentScreening({
          status: state.screening.status,
          effective_status: state.screening.effective_status,
          flagged_questions: [],
          requires_obstetric_clearance: false,
        });
      }
    }
  }
};

export const reconcileOnboarding = async (): Promise<OnboardingState | null> =>
  reconcileWith({
    flush: flushOutbox,
    pull: fetchOnboarding,
    listPending: listOutbox,
    apply: applyOnboardingState,
  });
