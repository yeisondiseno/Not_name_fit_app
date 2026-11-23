// React
import { useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";
// Components
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { Text } from "@/ui/Text";

// Utils
import { isoNow } from "@/db/database";
import { trackEvent } from "@/analytics/events";
import { persistTrainingSetupWrite, useTrainingSetup } from "@/setup/useTrainingSetup";
import { TRAINING_STEP_ACTIVITY } from "@/setup/trainingSteps";

export const TrainingSetupActivityScreen = () => {
  const { t } = useTranslation(["onboarding", "common"]);
  const { goNext } = useTrainingSetup();
  const [loading, setLoading] = useState(false);

  const onContinue = async (): Promise<void> => {
    setLoading(true);
    const at = isoNow();
    try {
      goNext(TRAINING_STEP_ACTIVITY);
      await persistTrainingSetupWrite({
        op: "recurring_put",
        payload: { client_updated_at: at, activities: [] },
        step: TRAINING_STEP_ACTIVITY,
      });
      await persistTrainingSetupWrite({
        op: "setup_step",
        payload: {
          step: TRAINING_STEP_ACTIVITY,
          values: { done: true },
          client_updated_at: at,
        },
        step: TRAINING_STEP_ACTIVITY,
        profilePatch: { recurring_activities: [] },
      });
      trackEvent("setup_step_completed", { block: "training", step: TRAINING_STEP_ACTIVITY });
    } finally {
      setLoading(false);
    }
  };

  return (
    <OnboardingScaffold
      title={t("weekActivitiesTitle")}
      continueLabel={t("common:continue")}
      continueTestID="training-setup-continue"
      onContinue={() => void onContinue()}
      loading={loading}
    >
      <Text>{t("weekActivitiesHint")}</Text>
    </OnboardingScaffold>
  );
};