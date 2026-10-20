// Hooks
import { useSyncLifecycle } from "@/hooks/useSyncLifecycle";

/** Runs background sync. Its status is shown per screen by `SyncStatusBanner`. */
export const SyncLifecycle = () => {
  useSyncLifecycle();
  return null;
};
