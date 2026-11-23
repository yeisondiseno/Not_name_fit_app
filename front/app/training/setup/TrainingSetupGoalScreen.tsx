// React
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { GoalOptionGrid } from "@/ui/GoalOptionGrid";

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
  const { t, i18n } = useTranslation(["onboarding", "common"]);
  const { goNext } = useTrainingSetup();
  const [goal, setGoal] = useState<UserGoal | null>(null);
  const goalRef = useRef<UserGoal | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void readCachedProfile().then((profile) => {
      if (profile.goal) {
        goalRef.current = profile.goal;
        setGoal(profile.goal);
      }
    });
  }, []);

  const goalOptions = useMemo(
    () => GOAL_OPTIONS.map((value) => ({ value, label: t(`goal.${value}`) })),
    [i18n.language],
  );

  const onContinue = useCallback((): void => {
    const resolvedGoal = goalRef.current ?? goal ?? "health";
    void (async () => {
      setLoading(true);
      try {
        const clientUpdatedAt = isoNow();
        await persistTrainingSetupWrite({
          op: "setup_step",
          payload: {
            step: TRAINING_STEP_GOAL,
            values: { goal: resolvedGoal },
            client_updated_at: clientUpdatedAt,
          },
          step: TRAINING_STEP_GOAL,
          profilePatch: { goal: resolvedGoal },
        });
        goNext(TRAINING_STEP_GOAL);
        trackEvent("setup_step_completed", { block: "training", step: TRAINING_STEP_GOAL });
      } finally {
        setLoading(false);
      }
    })();
  }, [goal, goNext]);

  return (
    <OnboardingScaffold
      title={t("goalTitle")}
      continueLabel={t("common:continue")}
      continueTestID="training-setup-continue"
      screenTestID="training-setup-goal"
      onContinue={onContinue}
      continueHint={t("continueHintGoal")}
      loading={loading}
    >
      <GoalOptionGrid
        value={goal}
        onChange={(value) => {
          goalRef.current = value;
          setGoal(value);
        }}
        testID="training-goal"
        label={t("goalLabel")}
        options={goalOptions}
      />
    </OnboardingScaffold>
  );
};