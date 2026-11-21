// React
import { useEffect, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { SegmentedControl } from "@/ui/SegmentedControl";

// Utils
import { isoNow } from "@/db/database";
import { GOAL_OPTIONS } from "@/onboarding/limits";
import { readCachedProfile } from "@/onboarding/useOnboardingState";
import { trackEvent } from "@/analytics/events";
import { persistTrainingSetupWrite, useTrainingSetup } from "@/setup/useTrainingSetup";
import { TRAINING_STEP_GOAL } from "@/setup/trainingSteps";

// Types
import type { UserGoal } from "@/domain/types";

export const TrainingSetupGoalScreen = () => {
  const { t } = useTranslation(["onboarding", "common"]);
  const { goNext } = useTrainingSetup();
  const [goal, setGoal] = useState<UserGoal | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void readCachedProfile().then((profile) => {
      if (profile.goal) {
        setGoal(profile.goal);
      }
    });
  }, []);

  const onContinue = (): void => {
    if (!goal) {
      return;
    }
    setLoading(true);
    goNext(TRAINING_STEP_GOAL);
    void persistTrainingSetupWrite({
      op: "setup_step",
      payload: { step: TRAINING_STEP_GOAL, values: { goal }, client_updated_at: isoNow() },
      step: TRAINING_STEP_GOAL,
      profilePatch: { goal },
    })
      .then(() => {
        trackEvent("setup_step_completed", { block: "training", step: TRAINING_STEP_GOAL });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <OnboardingScaffold
      title={t("goalTitle")}
      continueLabel={t("common:continue")}
      continueTestID="training-setup-continue"
      onContinue={onContinue}
      continueDisabled={!goal}
      loading={loading}
    >
      <SegmentedControl
        value={goal}
        onChange={setGoal}
        testID="training-goal"
        options={GOAL_OPTIONS.map((value) => ({ value, label: t(`goal.${value}`) }))}
      />
    </OnboardingScaffold>
  );
};