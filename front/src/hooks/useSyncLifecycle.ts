// React
import { useCallback, useEffect } from "react";
// React Native
import { AppState } from "react-native";
// Libraries
import * as Network from "expo-network";

// Utils
import { getAccessToken } from "@/api/tokenStore";
import { registerPushTokenIfPossible } from "@/notifications/push";
import { runFullSync } from "@/sync/engine";
import { refreshRulesetIfNeeded } from "@/sync/rulesetSync";
import { useSyncStore } from "@/stores/syncStore";

export const useSyncLifecycle = (): { syncNow: () => Promise<void> } => {
  const setStatus = useSyncStore((state) => state.setStatus);
  const setSynced = useSyncStore((state) => state.setSynced);
  const setError = useSyncStore((state) => state.setError);

  const syncNow = useCallback(async () => {
    const token = await getAccessToken();
    if (!token) {
      return;
    }
    const network = await Network.getNetworkStateAsync();
    if (!network.isConnected) {
      setStatus("offline");
      return;
    }
    setStatus("syncing");
    try {
      await refreshRulesetIfNeeded();
      await runFullSync();
      await registerPushTokenIfPossible();
      setSynced(new Date().toISOString());
    } catch (error) {
      setError(error instanceof Error ? error.message : "Sync failed");
    }
  }, [setError, setStatus, setSynced]);

  useEffect(() => {
    void syncNow();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void syncNow();
      }
    });
    return () => sub.remove();
  }, [syncNow]);

  return { syncNow };
};
