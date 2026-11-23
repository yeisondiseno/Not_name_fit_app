// React
import { useEffect, useMemo, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { TrainingSetupExperienceContent } from "@/app/training/setup/TrainingSetupExperienceContent";

// Utils
import { GOAL_OPTIONS } from "@/onboarding/limits";
import { readCachedProfile } from "@/onboarding/useOnboardingState";
import { trackEvent } from "@/analytics/events";
import { TRAINING_STEP_GOAL } from "@/setup/trainingSteps";
import { TrainingSetupGoalProvider } from "@/app/training/setup/trainingSetupGoalContext";

// Types
import type { UserGoal } from "@/domain/types";

export const TrainingSetupGoalScreen = () => {
  const { t, i18n } = useTranslation(["onboarding", "common"]);
  const [goal, setGoal] = useState<UserGoal | null>(null);
  const [showExperience, setShowExperience] = useState(false);

  useEffect(() => {
    void readCachedProfile().then((profile) => {
      if (profile.goal) {
        setGoal(profile.goal);
      }
      if (profile.training_experience) {
        setShowExperience(true);
      }
    });
  }, []);

  const goalOptions = useMemo(
    () => GOAL_OPTIONS.map((value) => ({ value, label: t(`goal.${value}`) })),
    [i18n.language, t],
  );

  const onContinue = (): void => {
    if (!goal) {
      return;
    }
    setShowExperience(true);
    trackEvent("setup_step_completed", { block: "training", step: TRAINING_STEP_GOAL });
  };

  if (showExperience) {
    return (
      <TrainingSetupGoalProvider goal={goal}>
        <TrainingSetupExperienceContent />
      </TrainingSetupGoalProvider>
    );
  }

  return (
    <OnboardingScaffold
      title={t("goalTitle")}
      continueLabel={t("common:continue")}
      continueTestID="training-setup-continue"
      screenTestID="training-setup-goal"
      onContinue={onContinue}
      continueDisabled={!goal}
    >
      <SegmentedControl
        value={goal}
        onChange={setGoal}
        testID="training-goal"
        options={goalOptions}
      />
    </OnboardingScaffold>
  );
};