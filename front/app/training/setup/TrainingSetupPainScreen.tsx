// React
import { useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { YesNoRow } from "@/ui/YesNoRow";

// Utils
import { isoNow } from "@/db/database";
import { trackEvent } from "@/analytics/events";
import { persistTrainingSetupWrite, useTrainingSetup } from "@/setup/useTrainingSetup";
import { TRAINING_STEP_PAIN } from "@/setup/trainingSteps";

export const TrainingSetupPainScreen = () => {
  const { t } = useTranslation(["onboarding", "common", "pain"]);
  const { goNext } = useTrainingSetup();
  const [hasPain, setHasPain] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);

  const onContinue = async (): Promise<void> => {
    if (hasPain === null) {
      return;
    }
    setLoading(true);
    try {
      goNext(TRAINING_STEP_PAIN);
      await persistTrainingSetupWrite({
        op: "setup_step",
        payload: {
          step: TRAINING_STEP_PAIN,
          values: { has_pain: hasPain },
          client_updated_at: isoNow(),
        },
        step: TRAINING_STEP_PAIN,
      });
      trackEvent("setup_step_completed", { block: "training", step: TRAINING_STEP_PAIN });
    } finally {
      setLoading(false);
    }
  };

  return (
    <OnboardingScaffold
      title={t("pain:title", { defaultValue: "Pain or injury" })}
      continueLabel={t("common:continue")}
      continueTestID="training-setup-continue"
      onContinue={() => void onContinue()}
      continueDisabled={hasPain === null}
      continueHint={hasPain === null ? t("common:continueHintRequired", { defaultValue: t("continueHintHealth") }) : undefined}
      loading={loading}
    >
      <YesNoRow
        testID="training-pain"
        label={t("pain:reportPrompt", { defaultValue: "Any pain affecting training?" })}
        value={hasPain}
        onChange={setHasPain}
        yesLabel={t("common:yes")}
        noLabel={t("common:no")}
        unansweredLabel={t("common:unanswered", { defaultValue: "Pick one" })}
      />
    </OnboardingScaffold>
  );
};