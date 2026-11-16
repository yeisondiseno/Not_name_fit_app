// React
import { useEffect, useState } from "react";
// Libraries
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Components
import { Banner } from "@/ui/Banner";
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { Text } from "@/ui/Text";
import { SafetyEmergencyText } from "@/app/safety/SafetyEmergencyText";

// Utils
import { isoNow } from "@/db/database";
import { trackEvent } from "@/analytics/events";
import { persistTrainingSetupWrite } from "@/setup/useTrainingSetup";
import {
  TRAINING_STEP_ACTIVITY,
  TRAINING_STEP_DAYS,
  TRAINING_STEP_EXPERIENCE,
  TRAINING_STEP_GOAL,
  TRAINING_STEP_PAIN,
  TRAINING_STEP_PLACE,
  TRAINING_STEP_REVEAL,
} from "@/setup/trainingSteps";

import type { TrainingStackParamList } from "@/navigation/types";

const seedLimitedSteps = async (): Promise<void> => {
  const at = isoNow();
  const steps: Array<{ step: number; values: Record<string, unknown> }> = [
    { step: TRAINING_STEP_GOAL, values: { goal: "health" } },
    { step: TRAINING_STEP_EXPERIENCE, values: { training_experience: "novice" } },
    { step: TRAINING_STEP_DAYS, values: { days_per_week: 2, session_minutes: 30 } },
    { step: TRAINING_STEP_PAIN, values: { has_pain: false } },
    { step: TRAINING_STEP_ACTIVITY, values: { done: true } },
    { step: TRAINING_STEP_PLACE, values: { training_place: "home" } },
  ];
  for (const item of steps) {
    await persistTrainingSetupWrite({
      op: "setup_step",
      payload: { step: item.step, values: item.values, client_updated_at: at },
      step: item.step,
      profilePatch: item.values,
      accountState: "active_limited",
    });
  }
};

export const TrainingSetupLimitedSummaryScreen = () => {
  const { t } = useTranslation(["onboarding", "common", "training"]);
  const navigation = useNavigation<NativeStackNavigationProp<TrainingStackParamList>>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    trackEvent("plan_revealed");
  }, []);

  const onContinue = async (): Promise<void> => {
    setLoading(true);
    await seedLimitedSteps();
    const completedAt = isoNow();
    await persistTrainingSetupWrite({
      op: "setup_complete_training",
      payload: { client_completed_at: completedAt },
      step: TRAINING_STEP_REVEAL,
      trainingSetupCompletedAt: completedAt,
      accountState: "active_limited",
    });
    trackEvent("setup_completed", { block: "training" });
    navigation.navigate("TrainingHome");
    setLoading(false);
  };

  return (
    <OnboardingScaffold
      title={t("revealLimitedTitle")}
      continueLabel={t("revealStart")}
      onContinue={() => void onContinue()}
      loading={loading}
      continueTestID="training-limited-continue"
    >
      <Banner live message={t("healthCheckReferral")} variant="warning" />
      <Text>{t("training:limitedActivityBody", { defaultValue: t("lightActivityBody") })}</Text>
      <SafetyEmergencyText variant="limited" testID="limited-safety-hint" />
    </OnboardingScaffold>
  );
};