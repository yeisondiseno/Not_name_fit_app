// Utils
import { fetchSetup } from "@/api/setupApi";
import { getFlag } from "@/flags/flags";
import { flushOutbox } from "@/onboarding/outbox";
import { listOutbox } from "@/onboarding/onboardingRepository";
import { reconcileWith } from "@/onboarding/reconcileCore";
import { applySetupState } from "@/setup/setupRepository";

import type { SetupState } from "@/api/setupApi";

export const reconcileSetup = async (): Promise<void> => {
  if (
    !getFlag("v3_training_setup") &&
    !getFlag("v3_food_setup") &&
    !getFlag("v3_sleep_setup")
  ) {
    return;
  }
  await reconcileWith<SetupState>({
    flush: flushOutbox,
    pull: fetchSetup,
    listPending: listOutbox,
    apply: applySetupState,
  });
};