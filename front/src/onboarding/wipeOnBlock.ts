import { deleteAllOutbox } from "@/onboarding/onboardingRepository";
import { clearSensitiveOnboardingDraft } from "@/onboarding/pendingBirthDate";
import { markBlocked } from "@/analytics/events";

/** Age gate failed: drop analytics, DOB draft, and queued onboarding payloads. */
export const wipeOnboardingBlock = async (): Promise<void> => {
  markBlocked();
  await clearSensitiveOnboardingDraft();
  await deleteAllOutbox();
};