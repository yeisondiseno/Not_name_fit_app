// React
import { useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { Slider } from "@/ui/Slider";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";

// Utils
import {
  DEFAULT_GOAL,
  DEFAULT_SLEEP_HOURS,
  DEFAULT_TRAINING_DAYS,
  type UserGoal,
} from "@/domain/types";
import { updateRemoteProfile } from "@/api/profileApi";
import { updateUserProfile } from "@/repositories/userRepository";
import { runFullSync } from "@/sync/engine";
import { useSessionStore } from "@/stores/appStores";

const GOAL_MAP: Record<UserGoal, string> = {
  performance: "performance",
  health: "health",
  fat_loss: "fat_loss",
};

export const OnboardingStepsScreen = () => {
  const { t } = useTranslation("onboarding");
  const userId = useSessionStore((state) => state.userId);
  const setSession = useSessionStore((state) => state.setSession);
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<UserGoal>(DEFAULT_GOAL);
  const [trainingDays, setTrainingDays] = useState(DEFAULT_TRAINING_DAYS);
  const [sleepHours, setSleepHours] = useState(DEFAULT_SLEEP_HOURS);
  const [loading, setLoading] = useState(false);

  const goalOptions = [
    { value: "performance" as const, label: t("goalPerformance") },
    { value: "health" as const, label: t("goalHealth") },
    { value: "fat_loss" as const, label: t("goalFatLoss") },
  ];

  const finish = async (skipped: boolean): Promise<void> => {
    if (!userId) {
      return;
    }
    setLoading(true);
    await updateUserProfile(userId, {
      goal: skipped ? DEFAULT_GOAL : goal,
      trainingDaysPerWeek: skipped ? DEFAULT_TRAINING_DAYS : trainingDays,
      targetSleepHours: skipped ? DEFAULT_SLEEP_HOURS : sleepHours,
      onboardingComplete: true,
    });
    try {
      await updateRemoteProfile({
        goal: GOAL_MAP[skipped ? DEFAULT_GOAL : goal],
        training_days_per_week: skipped ? DEFAULT_TRAINING_DAYS : trainingDays,
        target_sleep_hours: skipped ? DEFAULT_SLEEP_HOURS : sleepHours,
      });
      await runFullSync();
    } catch {
      // Sync when backend becomes available
    }
    setSession({ onboardingComplete: true });
    setLoading(false);
  };

  const handleSkip = (): void => {
    void finish(true);
  };

  const handleNext = (): void => {
    if (step < 2) {
      setStep((value) => value + 1);
      return;
    }
    void finish(false);
  };

  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h1">{t("onboardingTitle")}</Text>
        {step === 0 ? (
          <>
            <Text variant="label">{t("goalLabel")}</Text>
            <SegmentedControl options={goalOptions} value={goal} onChange={setGoal} />
          </>
        ) : null}
        {step === 1 ? (
          <Slider
            label={t("trainingDaysLabel")}
            min={1}
            max={7}
            value={trainingDays}
            onChange={setTrainingDays}
          />
        ) : null}
        {step === 2 ? (
          <Slider
            label={t("sleepTargetLabel")}
            min={5}
            max={10}
            value={sleepHours}
            onChange={setSleepHours}
          />
        ) : null}
        <Button
          label={step === 2 ? t("finish") : t("continue", { ns: "common" })}
          onPress={handleNext}
          loading={loading}
          fullWidth
        />
        <Button label={t("skip", { ns: "common" })} testID="onboarding-skip" variant="ghost" onPress={handleSkip} fullWidth />
      </Stack>
    </ScreenScroll>
  );
};
