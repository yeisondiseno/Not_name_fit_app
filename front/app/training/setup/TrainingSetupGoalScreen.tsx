// React
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// React Native
import { InteractionManager } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { GoalOptionGrid } from "@/ui/GoalOptionGrid";
import { SegmentedControl } from "@/ui/SegmentedControl";

// Utils
import { isoNow } from "@/db/database";
import { GOAL_OPTIONS, TRAINING_EXPERIENCE_OPTIONS } from "@/onboarding/limits";
import { readCachedProfile } from "@/onboarding/useOnboardingState";
import { trackEvent } from "@/analytics/events";
import { persistTrainingSetupWrite, useTrainingSetup } from "@/setup/useTrainingSetup";
import { TRAINING_STEP_EXPERIENCE, TRAINING_STEP_GOAL } from "@/setup/trainingSteps";

// Types
import type { TrainingExperience, UserGoal } from "@/domain/types";

export const TrainingSetupGoalScreen = () => {
  const { t, i18n } = useTranslation(["onboarding", "common"]);
  const { goNext } = useTrainingSetup();
  const [goal, setGoal] = useState<UserGoal | null>(null);
  const goalRef = useRef<UserGoal | null>(null);
  const experienceRef = useRef<TrainingExperience | null>(null);
  const [phase, setPhase] = useState<"goal" | "experience">("goal");
  const [experience, setExperience] = useState<TrainingExperience | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void readCachedProfile().then((profile) => {
      if (profile.goal) {
        goalRef.current = profile.goal;
        setGoal(profile.goal);
      }
      if (profile.training_experience) {
        experienceRef.current = profile.training_experience;
        setExperience(profile.training_experience);
        setPhase("experience");
      }
    });
  }, []);

  const goalOptions = useMemo(
    () => GOAL_OPTIONS.map((value) => ({ value, label: t(`goal.${value}`) })),
    [i18n.language],
  );

  const experienceOptions = useMemo(
    () =>
      TRAINING_EXPERIENCE_OPTIONS.map((value) => ({
        value,
        label: t(`experience.${value}`),
      })),
    [i18n.language],
  );

  const onContinue = useCallback((): void => {
    const resolvedGoal = goalRef.current ?? goal ?? "health";
    const resolvedExperience = experienceRef.current ?? experience;
    if (phase === "goal") {
      if (!goal && resolvedGoal) {
        goalRef.current = resolvedGoal;
        setGoal(resolvedGoal);
      }
      InteractionManager.runAfterInteractions(() => {
        setPhase("experience");
        trackEvent("setup_step_completed", { block: "training", step: TRAINING_STEP_GOAL });
      });
      return;
    }
    if (!resolvedExperience || !resolvedGoal) {
      return;
    }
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
        goNext(TRAINING_STEP_EXPERIENCE);
        trackEvent("setup_step_completed", { block: "training", step: TRAINING_STEP_EXPERIENCE });
        await persistTrainingSetupWrite({
          op: "setup_step",
          payload: {
            step: TRAINING_STEP_EXPERIENCE,
            values: { training_experience: resolvedExperience },
            client_updated_at: isoNow(),
          },
          step: TRAINING_STEP_EXPERIENCE,
          profilePatch: { training_experience: resolvedExperience },
        });
      } finally {
        setLoading(false);
      }
    })();
  }, [experience, goal, goNext, phase]);

  const onExperiencePhase = phase === "experience";

  return (
    <OnboardingScaffold
      title={onExperiencePhase ? t("experienceTitle") : t("goalTitle")}
      continueLabel={t("common:continue")}
      continueTestID="training-setup-continue"
      screenTestID={onExperiencePhase ? "training-setup-experience" : "training-setup-goal"}
      onContinue={onContinue}
      continueDisabled={onExperiencePhase ? !experienceRef.current && !experience : false}
      continueHint={!onExperiencePhase ? t("continueHintGoal") : undefined}
      loading={loading}
    >
      {onExperiencePhase ? (
        <SegmentedControl
          value={experience}
          onChange={(value) => {
            experienceRef.current = value;
            setExperience(value);
          }}
          testID="training-experience"
          options={experienceOptions}
        />
      ) : (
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
      )}
    </OnboardingScaffold>
  );
};