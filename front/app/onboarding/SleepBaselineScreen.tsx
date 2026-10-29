// React
import { useEffect, useState } from "react";
// Libraries
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

// Components
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { Slider } from "@/ui/Slider";

// Utils
import { isoNow } from "@/db/database";
import {
  SLEEP_BASELINE_HOURS_MAX,
  SLEEP_BASELINE_HOURS_MIN,
  SLEEP_BASELINE_HOURS_STEP,
} from "@/onboarding/limits";
import { persistOnboardingWrite, readCachedProfile, useOnboardingState } from "@/onboarding/useOnboardingState";
import { progressForScreen, SCREEN_SLEEP } from "@/onboarding/screens";
import { trackEvent } from "@/analytics/events";
import { patchProfile } from "@/api/profileApi";
import { useFeedbackStore } from "@/stores/feedbackStore";
import { DEFAULT_SLEEP_HOURS } from "@/domain/types";

type SleepScreenProps = { mode?: "onboarding" | "edit" };

const clampSleep = (value: number): number =>
  Math.min(SLEEP_BASELINE_HOURS_MAX, Math.max(SLEEP_BASELINE_HOURS_MIN, value));

export const SleepBaselineScreen = ({ mode = "onboarding" }: SleepScreenProps) => {
  const { t } = useTranslation(["onboarding", "common", "profile"]);
  const navigation = useNavigation();
  const { variant, screens, goNext } = useOnboardingState();
  const showSnackbar = useFeedbackStore((state) => state.showSnackbar);
  const [hours, setHours] = useState(DEFAULT_SLEEP_HOURS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (mode === "onboarding") {
      trackEvent("onboarding_screen_viewed", { screen_index: SCREEN_SLEEP, variant });
    }
    void readCachedProfile().then((profile) => {
      if (profile.sleep_baseline_hours) {
        setHours(clampSleep(profile.sleep_baseline_hours));
      } else if (profile.target_sleep_hours) {
        setHours(clampSleep(profile.target_sleep_hours));
      }
    });
  }, [mode, variant]);

  const progress = progressForScreen(SCREEN_SLEEP, screens);

  const handleContinue = async (): Promise<void> => {
    setLoading(true);
    if (mode === "edit") {
      try {
        await patchProfile({ sleep_baseline_hours: hours });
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
        screen: SCREEN_SLEEP,
        values: { sleep_baseline_hours: hours },
        client_updated_at: isoNow(),
      },
      profilePatch: { sleep_baseline_hours: hours },
      fromScreen: SCREEN_SLEEP
    });
    trackEvent("onboarding_screen_completed", { screen_index: SCREEN_SLEEP, variant });
    setLoading(false);
    goNext(SCREEN_SLEEP);
  };

  return (
    <OnboardingScaffold
      title={t("sleepTitle")}
      progressLabel={t("stepCount", { step: progress.n, total: progress.nTotal })}
      continueLabel={t("common:continue")}
      onContinue={() => void handleContinue()}
      loading={loading}
      continueTestID="sleep-continue"
    >
      <Slider
        label={t("sleepLabel")}
        min={SLEEP_BASELINE_HOURS_MIN}
        max={SLEEP_BASELINE_HOURS_MAX}
        step={SLEEP_BASELINE_HOURS_STEP}
        value={hours}
        onChange={setHours}
        testID="sleep-hours"
      />
    </OnboardingScaffold>
  );
};

export const SleepEditScreen = () => <SleepBaselineScreen mode="edit" />;
