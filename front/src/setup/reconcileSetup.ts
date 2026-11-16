// Utils
import { fetchSetup } from "@/api/setupApi";
import { getFlag } from "@/flags/flags";
import { flushOutbox } from "@/onboarding/outbox";
import { listOutbox } from "@/onboarding/onboardingRepository";
import { reconcileWith } from "@/onboarding/reconcile";
import { applySetupState } from "@/setup/setupRepository";

export const reconcileSetup = async (): Promise<void> => {
  if (!getFlag("v3_training_setup")) {
    return;
  }
  await reconcileWith({
    flush: flushOutbox,
    pull: fetchSetup,
    listPending: listOutbox,
    apply: applySetupState,
  });
};