// React
import { useCallback } from "react";
// Libraries
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

// Utils
import { getActiveUser, updateUserProfile } from "@/repositories/userRepository";
import { deleteAllOutbox, enqueueOutbox } from "@/onboarding/onboardingRepository";
import { clearSensitiveOnboardingDraft } from "@/onboarding/pendingBirthDate";
import { preparePatchScreenOutbox } from "@/onboarding/outboxPayload";
import { flushOutbox, type OutboxOp } from "@/onboarding/outbox";
import {
  nextEnabledScreenAfter,
  routeForStep,
  screensFor,
  SCREEN_ROUTE,
} from "@/onboarding/screens";
import { useSessionStore } from "@/stores/appStores";
import { trackEvent } from "@/analytics/events";

// Types
import type { AccountState } from "@/domain/types";
import type { OnboardingStackParamList } from "@/navigation/types";
import type { ProfileV2 } from "@/api/profileApi";

const mergeProfile = (raw: string | null, patch: Record<string, unknown>): string => {
  const current = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
  return JSON.stringify({ ...current, ...patch });
};

export const persistOnboardingWrite = async (input: {
  op: OutboxOp;
  payload: unknown;
  profilePatch?: Record<string, unknown>;
  accountState?: AccountState;
  onboardingStep?: number;
  fromScreen?: number;
  onboardingCompletedAt?: string | null;
  consentGrantedAt?: string | null;
  skipOutbox?: boolean;
}): Promise<void> => {
  const user = await getActiveUser();
  if (!user) {
    return;
  }
  if (input.accountState === "blocked") {
    await clearSensitiveOnboardingDraft();
    await deleteAllOutbox();
    input = { ...input, skipOutbox: true };
  }
  const screens = screensFor(useSessionStore.getState().onboardingVariant);
  const nextStep =
    input.fromScreen !== undefined
      ? nextEnabledScreenAfter(input.fromScreen, screens)
      : (input.onboardingStep ?? user.onboardingStep);
  const nextState = input.accountState ?? user.accountState;
  const completedAt =
    input.onboardingCompletedAt !== undefined
      ? input.onboardingCompletedAt
      : user.onboardingCompletedAt;
  await updateUserProfile(user.id, {
    profileJson: input.profilePatch
      ? mergeProfile(user.profileJson, input.profilePatch)
      : user.profileJson,
    onboardingStep: nextStep,
    accountState: nextState,
    onboardingCompletedAt: completedAt,
    onboardingComplete: Boolean(completedAt),
    consentGrantedAt: input.consentGrantedAt ?? user.consentGrantedAt,
    goal: (input.profilePatch?.goal as LocalUserGoal | undefined) ?? user.goal,
    trainingDaysPerWeek:
      (input.profilePatch?.days_per_week as number | undefined) ?? user.trainingDaysPerWeek,
    targetSleepHours:
      (input.profilePatch?.sleep_baseline_hours as number | undefined) ?? user.targetSleepHours,
  });
  useSessionStore.getState().setSession({
    accountState: nextState,
    onboardingStep: nextStep,
    onboardingComplete: Boolean(completedAt),
    consentGranted: Boolean(input.consentGrantedAt ?? user.consentGrantedAt),
  });
  if (!input.skipOutbox) {
    const durable =
      input.op === "patch_screen"
        ? await preparePatchScreenOutbox(
            input.payload as {
              screen: number;
              values: Record<string, unknown>;
              client_updated_at: string;
            },
          )
        : input.payload;
    await enqueueOutbox(input.op, input.payload, durable);
    void flushOutbox();
  }
};

type LocalUserGoal = import("@/domain/types").UserGoal;

export const readCachedProfile = async (): Promise<Partial<ProfileV2>> => {
  const user = await getActiveUser();
  if (!user?.profileJson) {
    return {};
  }
  try {
    return JSON.parse(user.profileJson) as Partial<ProfileV2>;
  } catch {
    return {};
  }
};

export const useOnboardingState = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<OnboardingStackParamList>>();
  const variant = useSessionStore((state) => state.onboardingVariant);
  const screens = screensFor(variant);

  const goNext = useCallback(
    (fromScreen: number): void => {
      const next = nextEnabledScreenAfter(fromScreen, screens);
      navigation.navigate(routeForStep(next, screens));
    },
    [navigation, screens],
  );

  const completeScreen = useCallback(
    async (
      screen: number,
      op: OutboxOp,
      payload: unknown,
      profilePatch?: Record<string, unknown>,
      extras?: { accountState?: AccountState; completedAt?: string | null },
    ): Promise<void> => {
      const nextStep = nextEnabledScreenAfter(screen, screens);
      await persistOnboardingWrite({
        op,
        payload,
        profilePatch,
        onboardingStep: extras?.completedAt ? nextStep : nextStep,
        accountState: extras?.accountState,
        onboardingCompletedAt: extras?.completedAt,
      });
      trackEvent("onboarding_screen_completed", { screen_index: screen, variant });
      if (extras?.accountState === "blocked" || extras?.completedAt) {
        return;
      }
      goNext(screen);
    },
    [goNext, screens, variant],
  );

  return { screens, variant, goNext, completeScreen, routeName: SCREEN_ROUTE };
};
