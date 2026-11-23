// React
import { useEffect, useMemo, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { SegmentedControl } from "@/ui/SegmentedControl";

// Utils
import { isoNow } from "@/db/database";
import { TRAINING_EXPERIENCE_OPTIONS } from "@/onboarding/limits";
import { readCachedProfile } from "@/onboarding/useOnboardingState";
import { trackEvent } from "@/analytics/events";
import { persistTrainingSetupWrite, useTrainingSetup } from "@/setup/useTrainingSetup";
import { TRAINING_STEP_EXPERIENCE, TRAINING_STEP_GOAL } from "@/setup/trainingSteps";

// Types
import type { TrainingExperience } from "@/domain/types";

export const TrainingSetupExperienceContent = () => {
  const { t, i18n } = useTranslation(["onboarding", "common"]);
  const { goNext } = useTrainingSetup();
  const [experience, setExperience] = useState<TrainingExperience | null>(null);
  const [loading, setLoading] = useState(false);

  const experienceOptions = useMemo(
    () =>
      TRAINING_EXPERIENCE_OPTIONS.map((value) => ({
        value,
        label: t(`experience.${value}`),
      })),
    [i18n.language],
  );

  useEffect(() => {
    void readCachedProfile().then((profile) => {
      if (profile.training_experience) {
        setExperience(profile.training_experience);
      }
    });
  }, []);

  const onContinue = async (): Promise<void> => {
    if (!experience) {
      return;
    }
    setLoading(true);
    try {
      const profile = await readCachedProfile();
      const goal = profile.goal;
      const clientUpdatedAt = isoNow();
      if (goal) {
        await persistTrainingSetupWrite({
          op: "setup_step",
          payload: {
            step: TRAINING_STEP_GOAL,
            values: { goal },
            client_updated_at: clientUpdatedAt,
          },
          step: TRAINING_STEP_GOAL,
          profilePatch: { goal },
        });
      }
      goNext(TRAINING_STEP_EXPERIENCE);
      trackEvent("setup_step_completed", { block: "training", step: TRAINING_STEP_EXPERIENCE });
      await persistTrainingSetupWrite({
        op: "setup_step",
        payload: {
          step: TRAINING_STEP_EXPERIENCE,
          values: { training_experience: experience },
          client_updated_at: isoNow(),
        },
        step: TRAINING_STEP_EXPERIENCE,
        profilePatch: { training_experience: experience },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <OnboardingScaffold
      title={t("experienceTitle")}
      continueLabel={t("common:continue")}
      continueTestID="training-setup-continue"
      screenTestID="training-setup-experience"
      onContinue={() => void onContinue()}
      continueDisabled={!experience}
      loading={loading}
    >
      <SegmentedControl
        value={experience}
        onChange={setExperience}
        testID="training-experience"
        options={experienceOptions}
      />
    </OnboardingScaffold>
  );
};