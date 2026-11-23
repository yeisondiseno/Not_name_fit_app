// React
import { useEffect, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { NumberStepper } from "@/ui/NumberStepper";
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { SegmentedControl } from "@/ui/SegmentedControl";

// Utils
import { isoNow } from "@/db/database";
import {
  DAYS_PER_WEEK_MAX_V3_TEST,
  DAYS_PER_WEEK_MIN,
  SESSION_MINUTES_OPTIONS,
} from "@/onboarding/limits";
import { readCachedProfile } from "@/onboarding/useOnboardingState";
import { trackEvent } from "@/analytics/events";
import { persistTrainingSetupWrite, useTrainingSetup } from "@/setup/useTrainingSetup";
import { TRAINING_STEP_DAYS } from "@/setup/trainingSteps";
import { DEFAULT_TRAINING_DAYS } from "@/domain/types";

export const TrainingSetupDaysScreen = () => {
  const { t } = useTranslation(["onboarding", "common"]);
  const { goNext } = useTrainingSetup();
  const [days, setDays] = useState(DEFAULT_TRAINING_DAYS);
  const [minutes, setMinutes] = useState<(typeof SESSION_MINUTES_OPTIONS)[number]>(60);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void readCachedProfile().then((profile) => {
      if (profile.days_per_week) {
        setDays(profile.days_per_week);
      }
      if (profile.session_minutes) {
        setMinutes(profile.session_minutes);
      }
    });
  }, []);

  const onContinue = async (): Promise<void> => {
    setLoading(true);
    try {
      goNext(TRAINING_STEP_DAYS);
      await persistTrainingSetupWrite({
        op: "setup_step",
        payload: {
          step: TRAINING_STEP_DAYS,
          values: { days_per_week: days, session_minutes: minutes },
          client_updated_at: isoNow(),
        },
        step: TRAINING_STEP_DAYS,
        profilePatch: { days_per_week: days, session_minutes: minutes },
      });
      trackEvent("setup_step_completed", { block: "training", step: TRAINING_STEP_DAYS });
    } finally {
      setLoading(false);
    }
  };

  return (
    <OnboardingScaffold
      title={t("weekTitle")}
      continueLabel={t("common:continue")}
      continueTestID="training-setup-continue"
      onContinue={() => void onContinue()}
      loading={loading}
    >
      <NumberStepper
        label={t("daysPerWeek")}
        value={days}
        min={DAYS_PER_WEEK_MIN}
        max={DAYS_PER_WEEK_MAX_V3_TEST}
        step={1}
        decrementLabel={t("decrement")}
        incrementLabel={t("increment")}
        onChange={setDays}
      />
      <SegmentedControl
        value={String(minutes)}
        onChange={(value) =>
          setMinutes(Number(value) as (typeof SESSION_MINUTES_OPTIONS)[number])
        }
        options={SESSION_MINUTES_OPTIONS.map((value) => ({
          value: String(value),
          label: t(`sessionMinutes.${value}`),
        }))}
      />
    </OnboardingScaffold>
  );
};