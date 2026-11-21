// React
import { useState } from "react";
// Libraries
import * as Crypto from "expo-crypto";
import { useTranslation } from "react-i18next";

// Components
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { SegmentedControl } from "@/ui/SegmentedControl";

// Utils
import { isoNow } from "@/db/database";
import { trackEvent } from "@/analytics/events";
import { enqueueOutbox } from "@/onboarding/onboardingRepository";
import { persistTrainingSetupWrite, useTrainingSetup } from "@/setup/useTrainingSetup";
import { flushOutbox } from "@/onboarding/outbox";
import { TRAINING_STEP_PLACE } from "@/setup/trainingSteps";

import type { TrainingPlace } from "@/domain/types";

const PLACES: TrainingPlace[] = ["gym", "home"];

export const TrainingSetupPlaceScreen = () => {
  const { t } = useTranslation(["onboarding", "common"]);
  const { goNext } = useTrainingSetup();
  const [place, setPlace] = useState<TrainingPlace | null>(null);
  const [loading, setLoading] = useState(false);

  const onContinue = async (): Promise<void> => {
    if (!place) {
      return;
    }
    setLoading(true);
    if (place === "gym") {
      await enqueueOutbox("inventory_put", {
        client_id: Crypto.randomUUID(),
        base_revision: 0,
        place: "gym",
        package: "full_gym",
      });
      void flushOutbox();
    }
    goNext(TRAINING_STEP_PLACE, place);
    await persistTrainingSetupWrite({
      op: "setup_step",
      payload: {
        step: TRAINING_STEP_PLACE,
        values: { training_place: place },
        client_updated_at: isoNow(),
      },
      step: TRAINING_STEP_PLACE,
      profilePatch: { training_place: place, equipment: place === "gym" ? "full_gym" : "bodyweight" },
      trainingPlace: place,
    });
    trackEvent("setup_step_completed", { block: "training", step: TRAINING_STEP_PLACE });
    setLoading(false);
  };

  return (
    <OnboardingScaffold
      title={t("equipmentTitle")}
      continueLabel={t("common:continue")}
      continueTestID="training-setup-continue"
      onContinue={() => void onContinue()}
      continueDisabled={!place}
      loading={loading}
    >
      <SegmentedControl
        value={place}
        onChange={setPlace}
        testID="training-place"
        options={PLACES.map((value) => ({
          value,
          label: t(value === "gym" ? "equipment.full_gym" : "equipment.bodyweight"),
        }))}
      />
    </OnboardingScaffold>
  );
};