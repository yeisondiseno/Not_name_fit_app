// Utils
import { clearTokens } from "@/api/tokenStore";
import { queryClient } from "@/queryClient";
import { clearSyncCursors, deleteAllUsers } from "@/repositories/userRepository";
import { deleteAllScreeningKeys } from "@/screening/screeningStore";
import { markSignedOut } from "@/analytics/events";
import { useSessionStore } from "@/stores/appStores";

export const wipeLocalData = async (): Promise<void> => {
  await deleteAllUsers();
  await clearSyncCursors();
  await deleteAllScreeningKeys();
  await clearTokens();
  queryClient.clear();
  markSignedOut();
  useSessionStore.getState().clearSession();
};
