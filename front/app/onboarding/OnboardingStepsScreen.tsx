// React
import { useEffect, useState } from "react";
// React Native
import { BackHandler, StyleSheet, View } from "react-native";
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
import { useFeedbackStore } from "@/stores/feedbackStore";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Constants
const TOTAL_STEPS = 3;
const LAST_STEP = TOTAL_STEPS - 1;

export const OnboardingStepsScreen = () => {
  const { t } = useTranslation(["onboarding", "common"]);
  const theme = useTheme();
  const styles = makeStyles(theme);
  const userId = useSessionStore((state) => state.userId);
  const setSession = useSessionStore((state) => state.setSession);
  const showSnackbar = useFeedbackStore((state) => state.showSnackbar);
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

  // External system: Android hardware/predictive Back steps back through the baseline first.
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (step === 0) {
        return false;
      }
      setStep((value) => value - 1);
      return true;
    });
    return () => sub.remove();
  }, [step]);

  const finish = async (skipped: boolean): Promise<void> => {
    if (!userId) {
      return;
    }
    setLoading(true);
    const baseline = {
      goal: skipped ? DEFAULT_GOAL : goal,
      trainingDays: skipped ? DEFAULT_TRAINING_DAYS : trainingDays,
      sleepHours: skipped ? DEFAULT_SLEEP_HOURS : sleepHours,
    };
    try {
      await updateUserProfile(userId, {
        goal: baseline.goal,
        trainingDaysPerWeek: baseline.trainingDays,
        targetSleepHours: baseline.sleepHours,
        onboardingComplete: true,
      });
    } catch {
      showSnackbar({ tone: "error", message: t("errorGeneric") });
      setLoading(false);
      return;
    }
    try {
      await updateRemoteProfile({
        goal: baseline.goal,
        training_days_per_week: baseline.trainingDays,
        target_sleep_hours: baseline.sleepHours,
      });
      await runFullSync();
    } catch {
      // Saved locally; sync retries when the backend becomes available.
    }
    setSession({ onboardingComplete: true });
    setLoading(false);
  };

  const handleNext = (): void => {
    if (step < LAST_STEP) {
      setStep((value) => value + 1);
      return;
    }
    void finish(false);
  };

  const stepContent = [
    <Stack key="goal" gap="md">
      <Text variant="h2">{t("goalLabel")}</Text>
      <SegmentedControl options={goalOptions} value={goal} onChange={setGoal} vertical />
    </Stack>,
    <Slider
      key="days"
      label={t("trainingDaysLabel")}
      min={1}
      max={7}
      value={trainingDays}
      onChange={setTrainingDays}
      testID="onboarding-training-days"
      labelVariant="h2"
    />,
    <Slider
      key="sleep"
      label={t("sleepTargetLabel")}
      min={5}
      max={10}
      value={sleepHours}
      onChange={setSleepHours}
      testID="onboarding-sleep-target"
      labelVariant="h2"
    />,
  ];

  return (
    <ScreenScroll>
      <Stack>
        <Stack gap="md">
          <Text variant="meta" muted accessibilityLiveRegion="polite">
            {t("stepCount", { step: step + 1, total: TOTAL_STEPS })}
          </Text>
          <View
            style={styles.progress}
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 1, max: TOTAL_STEPS, now: step + 1 }}
          >
            {Array.from({ length: TOTAL_STEPS }, (_, index) => (
              <View
                key={index}
                style={[styles.progressSegment, index <= step ? styles.progressDone : null]}
              />
            ))}
          </View>
          <Text variant="h1" accessibilityRole="header">
            {t("onboardingTitle")}
          </Text>
        </Stack>
        {stepContent[step]}
        <Button
          label={step === LAST_STEP ? t("finish") : t("common:continue")}
          onPress={handleNext}
          loading={loading}
          fullWidth
        />
        {step > 0 ? (
          <Button
            label={t("common:back")}
            variant="secondary"
            onPress={() => setStep((value) => value - 1)}
            disabled={loading}
            fullWidth
          />
        ) : null}
        <Button
          label={t("common:skip")}
          testID="onboarding-skip"
          variant="ghost"
          onPress={() => void finish(true)}
          disabled={loading}
          fullWidth
        />
      </Stack>
    </ScreenScroll>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    progress: { flexDirection: "row", gap: theme.spacing.xs },
    progressSegment: {
      flex: 1,
      height: 4,
      borderRadius: theme.radius.pill,
      backgroundColor: theme.colors.border,
    },
    progressDone: { backgroundColor: theme.colors.primaryOnSurface },
  });
