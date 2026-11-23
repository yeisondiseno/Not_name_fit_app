// Utils
import { clearTokens } from "@/api/tokenStore";
import { queryClient } from "@/queryClient";
import { clearSyncCursors, deleteAllUsers } from "@/repositories/userRepository";
import { deleteAllScreeningKeys } from "@/screening/screeningStore";
import { wipePainAreas } from "@/pain/painStore";
import { clearSensitiveOnboardingDraft } from "@/onboarding/pendingBirthDate";
import { markSignedOut } from "@/analytics/events";
import { useSessionStore } from "@/stores/appStores";

export const wipeLocalData = async (): Promise<void> => {
  await clearSensitiveOnboardingDraft();
  await deleteAllUsers();
  await clearSyncCursors();
  await deleteAllScreeningKeys();
  await wipePainAreas();
  await clearTokens();
  queryClient.clear();
  markSignedOut();
  useSessionStore.getState().clearSession();
};
