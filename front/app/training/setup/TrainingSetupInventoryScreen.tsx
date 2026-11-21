// React
import { useEffect, useState } from "react";
// Libraries
import * as Crypto from "expo-crypto";
import { useTranslation } from "react-i18next";

// Components
import { OnboardingScaffold } from "@/onboarding/OnboardingScaffold";
import { Text } from "@/ui/Text";

// Utils
import { isoNow } from "@/db/database";
import { getActiveUser } from "@/repositories/userRepository";
import { upsertLocalInventory } from "@/repositories/inventoryRepository";
import { emptyHomeInventory } from "@/inventory/types";
import { trackEvent } from "@/analytics/events";
import { persistTrainingSetupWrite, useTrainingSetup } from "@/setup/useTrainingSetup";
import { TRAINING_STEP_INVENTORY } from "@/setup/trainingSteps";

const MINIMAL_HOME = (): ReturnType<typeof emptyHomeInventory> => ({
  ...emptyHomeInventory(),
  bands: ["medium"],
  chair_or_step: true,
  dumbbells: {
    pairs: true,
    weights: [
      { v: 10, u: "kg" },
      { v: 12.5, u: "kg" },
    ],
  },
});

export const TrainingSetupInventoryScreen = () => {
  const { t } = useTranslation(["onboarding", "common"]);
  const { goNext } = useTrainingSetup();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    trackEvent("inventory_started", { place: "home" });
  }, []);

  const onContinue = async (): Promise<void> => {
    setLoading(true);
    const user = await getActiveUser();
    const items = MINIMAL_HOME();
    const clientId = Crypto.randomUUID();
    if (user) {
      await upsertLocalInventory(user.id, {
        place: "home",
        package: null,
        items,
        revision: 1,
        hash: null,
        weightsKnown: true,
      });
    }
    await persistTrainingSetupWrite({
      op: "inventory_put",
      payload: {
        client_id: clientId,
        base_revision: 0,
        place: "home",
        items,
      },
      step: TRAINING_STEP_INVENTORY,
    });
    goNext(TRAINING_STEP_INVENTORY, "home");
    await persistTrainingSetupWrite({
      op: "setup_step",
      payload: {
        step: TRAINING_STEP_INVENTORY,
        values: { done: true },
        client_updated_at: isoNow(),
      },
      step: TRAINING_STEP_INVENTORY,
      profilePatch: { equipment: "home_dumbbells" },
    });
    trackEvent("inventory_completed", { place: "home" });
    trackEvent("setup_step_completed", { block: "training", step: TRAINING_STEP_INVENTORY });
    setLoading(false);
  };

  return (
    <OnboardingScaffold
      title={t("equipment.home_dumbbells")}
      continueLabel={t("common:continue")}
      onContinue={() => void onContinue()}
      loading={loading}
    >
      <Text>{t("equipmentHint", { defaultValue: "Confirm the equipment you have at home." })}</Text>
    </OnboardingScaffold>
  );
};