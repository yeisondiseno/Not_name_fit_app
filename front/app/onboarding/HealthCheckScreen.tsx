// React
import { useEffect, useState } from "react";
// Libraries
import { useNavigation, useRoute } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import * as Crypto from "expo-crypto";

// Components
import { HealthCheck, type HealthCheckAnswers } from "@/screening/HealthCheck";
import { OnboardingProgress } from "@/ui/OnboardingProgress";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";

// Utils
import { isoNow } from "@/db/database";
import { enqueueOutbox } from "@/onboarding/onboardingRepository";
import { flushOutbox } from "@/onboarding/outbox";
import { persistOnboardingWrite, useOnboardingState } from "@/onboarding/useOnboardingState";
import { persistTrainingSetupWrite, useTrainingSetup } from "@/setup/useTrainingSetup";
import { assertOutboxPayload } from "@/setup/outboxSchemas";
import { TRAINING_STEP_HEALTH } from "@/setup/trainingSteps";
import { progressForScreen, SCREEN_HEALTH_CHECK } from "@/onboarding/screens";
import { deriveStatus } from "@/screening/deriveStatus";
import { saveCurrentScreening, savePendingScreening } from "@/screening/screeningStore";
import type { ScreeningAnsweredIn } from "@/screening/screeningStore";
import { trackEvent } from "@/analytics/events";

export type HealthCheckMode = "onboarding" | "redo" | "training_setup" | "food_setup";

type HealthCheckScreenProps = {
  mode?: HealthCheckMode;
};

export const HealthCheckScreen = ({ mode }: HealthCheckScreenProps) => {
  const { t } = useTranslation(["onboarding", "common"]);
  const navigation = useNavigation();
  const route = useRoute();
  const routeMode = (route.params as { mode?: HealthCheckMode } | undefined)?.mode;
  const resolvedMode = mode ?? routeMode ?? "onboarding";
  const { variant, screens, goNext } = useOnboardingState();
  const trainingSetup = useTrainingSetup();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (resolvedMode === "onboarding") {
      trackEvent("onboarding_screen_viewed", { screen_index: SCREEN_HEALTH_CHECK, variant });
    }
  }, [resolvedMode, variant]);

  const progress = progressForScreen(SCREEN_HEALTH_CHECK, screens);

  const answeredInForMode = (): ScreeningAnsweredIn | undefined => {
    if (resolvedMode === "training_setup") {
      return "training";
    }
    if (resolvedMode === "food_setup") {
      return "food";
    }
    return undefined;
  };

  const handleContinue = async (
    payloadAnswers: HealthCheckAnswers,
    derived: ReturnType<typeof deriveStatus>,
  ): Promise<void> => {
    setLoading(true);
    try {
    const clientId = Crypto.randomUUID();
    const answeredAt = isoNow();
    const answeredIn = answeredInForMode();
    await savePendingScreening(clientId, payloadAnswers, answeredAt, answeredIn);
    await saveCurrentScreening({
      status: derived.status,
      effective_status: derived.status,
      flagged_questions: derived.flagged,
      requires_obstetric_clearance: derived.requires_obstetric_clearance,
    });
    if (answeredIn) {
      trackEvent("health_check_completed", { answered_in: answeredIn });
    }

    if (resolvedMode === "training_setup") {
      trackEvent("setup_step_completed", { block: "training", step: TRAINING_STEP_HEALTH });
      const limited = derived.status === "limited";
      if (limited) {
        await persistTrainingSetupWrite({
          op: "health_screening",
          payload: { client_id: clientId, answered_in: "training" },
          step: TRAINING_STEP_HEALTH,
          accountState: "active_limited",
        });
        navigation.navigate("TrainingSetupLimited" as never);
      } else {
        await persistTrainingSetupWrite({
          op: "health_screening",
          payload: { client_id: clientId, answered_in: "training" },
          step: TRAINING_STEP_HEALTH,
        });
        trainingSetup.goNext(TRAINING_STEP_HEALTH);
      }
    } else if (resolvedMode === "food_setup") {
      trackEvent("setup_step_completed", { block: "food", step: "safety_screens_done" });
      const payload = { client_id: clientId, answered_in: "food" as const };
      assertOutboxPayload("health_screening", payload);
      await enqueueOutbox("health_screening", payload);
      void flushOutbox();
      navigation.goBack();
    } else {
      await persistOnboardingWrite({
        op: "health_screening",
        payload: { client_id: clientId },
        fromScreen: resolvedMode === "onboarding" ? SCREEN_HEALTH_CHECK : undefined,
      });
      if (resolvedMode === "onboarding") {
        trackEvent("onboarding_screen_completed", { screen_index: SCREEN_HEALTH_CHECK, variant });
        goNext(SCREEN_HEALTH_CHECK);
      } else {
        navigation.goBack();
      }
    }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenScroll showSyncBanner={resolvedMode === "onboarding"}>
      <Stack>
        {resolvedMode === "onboarding" ? (
          <OnboardingProgress
            label={t("stepCount", { step: progress.n, total: progress.nTotal })}
            testID="onboarding-progress"
          />
        ) : null}
        <Text variant="h1" accessibilityRole="header">
          {t("healthCheckTitle")}
        </Text>
        <HealthCheck
          continueLabel={t("common:continue")}
          continueHint={t("continueHintHealth")}
          loading={loading}
          onContinue={(answers, derived) => void handleContinue(answers, derived)}
        />
      </Stack>
    </ScreenScroll>
  );
};