// React
import { useEffect, useMemo, useState } from "react";
// Libraries
import { useNavigation, useRoute } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import * as Crypto from "expo-crypto";

// Components
import { Banner } from "@/ui/Banner";
import { Button } from "@/ui/Button";
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { Text } from "@/ui/Text";
import { YesNoRow } from "@/ui/YesNoRow";

// Utils
import { isoNow } from "@/db/database";
import { persistOnboardingWrite, useOnboardingState } from "@/onboarding/useOnboardingState";
import { persistTrainingSetupWrite, useTrainingSetup } from "@/setup/useTrainingSetup";
import { TRAINING_STEP_HEALTH } from "@/setup/trainingSteps";
import { progressForScreen, SCREEN_HEALTH_CHECK } from "@/onboarding/screens";
import { loadQuestionnaire, questionIds } from "@/screening/questionnaire";
import { deriveStatus } from "@/screening/deriveStatus";
import { saveCurrentScreening, savePendingScreening } from "@/screening/screeningStore";
import { trackEvent } from "@/analytics/events";

// Types

type HealthCheckScreenProps = {
  mode?: "onboarding" | "redo" | "training_setup";
};

export const HealthCheckScreen = ({ mode }: HealthCheckScreenProps) => {
  const { t } = useTranslation(["onboarding", "common"]);
  const navigation = useNavigation();
  const route = useRoute();
  const routeMode = (
    route.params as { mode?: "onboarding" | "redo" | "training_setup" } | undefined
  )?.mode;
  const resolvedMode = mode ?? routeMode ?? "onboarding";
  const { variant, screens, goNext } = useOnboardingState();
  const trainingSetup = useTrainingSetup();
  const ids = useMemo(() => questionIds(), []);
  const [answers, setAnswers] = useState<Record<string, boolean | null>>(
    Object.fromEntries(ids.map((id) => [id, null])),
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (resolvedMode === "onboarding") {
      trackEvent("onboarding_screen_viewed", { screen_index: SCREEN_HEALTH_CHECK, variant });
    }
  }, [resolvedMode, variant]);

  const allAnswered = ids.every((id) => typeof answers[id] === "boolean");
  const derived = allAnswered
    ? deriveStatus(
        loadQuestionnaire(),
        Object.fromEntries(ids.map((id) => [id, Boolean(answers[id])])),
      )
    : null;
  const limited = derived?.status === "limited";
  const obstetric = derived?.requires_obstetric_clearance === true;
  const progress = progressForScreen(SCREEN_HEALTH_CHECK, screens);

  const setAllNo = (): void => {
    setAnswers(Object.fromEntries(ids.map((id) => [id, false])));
  };

  const handleContinue = async (): Promise<void> => {
    if (!allAnswered || !derived) {
      return;
    }
    setLoading(true);
    const clientId = Crypto.randomUUID();
    const answeredAt = isoNow();
    const payloadAnswers = Object.fromEntries(ids.map((id) => [id, Boolean(answers[id])]));
    const answeredIn = resolvedMode === "training_setup" ? ("training" as const) : undefined;
    await savePendingScreening(clientId, payloadAnswers, answeredAt, answeredIn);
    await saveCurrentScreening({
      status: derived.status,
      effective_status: derived.status,
      flagged_questions: derived.flagged,
      requires_obstetric_clearance: derived.requires_obstetric_clearance,
    });
    if (resolvedMode === "training_setup") {
      trackEvent("setup_step_completed", { block: "training", step: TRAINING_STEP_HEALTH });
      await persistTrainingSetupWrite({
        op: "health_screening",
        payload: { client_id: clientId, answered_in: "training" },
        step: TRAINING_STEP_HEALTH,
        accountState: limited ? "active_limited" : undefined,
      });
      trainingSetup.goNext(TRAINING_STEP_HEALTH);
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
    setLoading(false);
  };

  return (
    <OnboardingScaffold
      title={t("healthCheckTitle")}
      progressLabel={
        resolvedMode === "onboarding"
          ? t("stepCount", { step: progress.n, total: progress.nTotal })
          : undefined
      }
      continueLabel={t("common:continue")}
      onContinue={() => void handleContinue()}
      continueDisabled={!allAnswered}
      continueHint={t("continueHintHealth")}
      loading={loading}
      continueTestID="healthcheck-continue"
    >
      <Banner message={t("healthCheckHint")} variant="info" />
      {limited ? (
        <Banner
          live
          message={t(obstetric ? "healthCheckReferralQ6" : "healthCheckReferral")}
          variant="warning"
        />
      ) : null}
      {ids.map((id, index) => (
        <YesNoRow
          key={id}
          label={t(`healthCheck.${id}`)}
          value={answers[id] ?? null}
          onChange={(value) => setAnswers((current) => ({ ...current, [id]: value }))}
          yesLabel={t("common:yes")}
          noLabel={t("common:no")}
          unansweredLabel={t("unanswered")}
          hint={t("healthCheckQuestionHint", { n: index + 1 })}
          testID={`healthcheck-${id}`}
        />
      ))}
      <Button
        label={t("healthCheckNone")}
        variant="secondary"
        testID="healthcheck-none"
        onPress={setAllNo}
        fullWidth
      />
      {ids.every((id) => answers[id] === false) ? (
        <Text accessibilityLiveRegion="polite">{t("healthCheckAllNo")}</Text>
      ) : null}
    </OnboardingScaffold>
  );
};
