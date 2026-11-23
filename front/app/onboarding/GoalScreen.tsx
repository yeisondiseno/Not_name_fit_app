// React
import { useEffect, useState } from "react";
// Libraries
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

// Components
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { GoalOptionGrid } from "@/ui/GoalOptionGrid";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { Text } from "@/ui/Text";

// Utils
import { isoNow } from "@/db/database";
import { GOAL_OPTIONS, TRAINING_EXPERIENCE_OPTIONS } from "@/onboarding/limits";
import { persistOnboardingWrite, readCachedProfile, useOnboardingState } from "@/onboarding/useOnboardingState";
import { progressForScreen, SCREEN_GOAL } from "@/onboarding/screens";
import { trackEvent } from "@/analytics/events";
import { patchProfile } from "@/api/profileApi";
import { useFeedbackStore } from "@/stores/feedbackStore";

// Types
import type { TrainingExperience, UserGoal } from "@/domain/types";

type GoalScreenProps = { mode?: "onboarding" | "edit" };

export const GoalScreen = ({ mode = "onboarding" }: GoalScreenProps) => {
  const { t } = useTranslation(["onboarding", "common", "profile"]);
  const navigation = useNavigation();
  const { variant, screens, goNext } = useOnboardingState();
  const showSnackbar = useFeedbackStore((state) => state.showSnackbar);
  const [goal, setGoal] = useState<UserGoal | null>(null);
  const [experience, setExperience] = useState<TrainingExperience | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (mode === "onboarding") {
      trackEvent("onboarding_screen_viewed", { screen_index: SCREEN_GOAL, variant });
    }
    void readCachedProfile().then((profile) => {
      if (profile.goal) {
        setGoal(profile.goal);
      }
      if (profile.training_experience) {
        setExperience(profile.training_experience);
      }
    });
  }, [mode, variant]);

  const progress = progressForScreen(SCREEN_GOAL, screens);

  const handleContinue = async (): Promise<void> => {
    if (!goal || !experience) {
      return;
    }
    setLoading(true);
    if (mode === "edit") {
      try {
        await patchProfile({ goal, training_experience: experience });
      } catch {
        showSnackbar({ tone: "info", message: t("profile:savedLocalOnly") });
      }
      setLoading(false);
      navigation.goBack();
      return;
    }
    await persistOnboardingWrite({
      op: "patch_screen",
      payload: {
        screen: SCREEN_GOAL,
        values: { goal, training_experience: experience },
        client_updated_at: isoNow(),
      },
      profilePatch: { goal, training_experience: experience },
      fromScreen: SCREEN_GOAL,
    });
    trackEvent("onboarding_screen_completed", { screen_index: SCREEN_GOAL, variant });
    setLoading(false);
    goNext(SCREEN_GOAL);
  };

  return (
    <OnboardingScaffold
      title={t("goalTitle")}
      progressLabel={t("stepCount", { step: progress.n, total: progress.nTotal })}
      continueLabel={t("common:continue")}
      onContinue={() => void handleContinue()}
      continueDisabled={!goal || !experience}
      loading={loading}
      continueTestID="goal-continue"
    >
      <Text variant="labelLg">{t("goalLabel")}</Text>
      <GoalOptionGrid
        options={GOAL_OPTIONS.map((value) => ({ value, label: t(`goal.${value}`) }))}
        value={goal}
        onChange={setGoal}
        label={t("goalLabel")}
        testID="onboarding-goal"
      />
      <Text variant="labelLg">{t("experienceLabel")}</Text>
      <SegmentedControl
        options={TRAINING_EXPERIENCE_OPTIONS.map((value) => ({
          value,
          label: t(`experience.${value}`),
        }))}
        value={experience}
        onChange={setExperience}
        vertical
      />
    </OnboardingScaffold>
  );
};

export const GoalTrainingEditScreen = () => <GoalScreen mode="edit" />;
