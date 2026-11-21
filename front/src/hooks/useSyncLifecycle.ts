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
import { getFlag, refreshFlags } from "@/flags/flags";
import { flushOutbox } from "@/onboarding/outbox";
import { reconcileOnboarding } from "@/onboarding/reconcile";
import { useSyncStore } from "@/stores/syncStore";
import { useSessionStore } from "@/stores/appStores";

export const useSyncLifecycle = (): { syncNow: () => Promise<void> } => {
  const setStatus = useSyncStore((state) => state.setStatus);
  const setSynced = useSyncStore((state) => state.setSynced);
  const setError = useSyncStore((state) => state.setError);

  const syncNow = useCallback(async () => {
    // Connectivity first: a local-only user (no token yet) still needs to know they're offline.
    const network = await Network.getNetworkStateAsync();
    if (!network.isConnected || network.isInternetReachable === false) {
      setStatus("offline");
      return;
    }
    const token = await getAccessToken();
    if (!token) {
      setStatus("idle");
      return;
    }
    setStatus("syncing");
    try {
      await refreshFlags();
      const session = useSessionStore.getState();
      const accountState = session.accountState;
      const trainingSetupInProgress =
        getFlag("v3_training_setup") &&
        session.onboardingComplete &&
        session.trainingSetupCompletedAt === null;
      if (accountState === "onboarding" || accountState === "blocked") {
        await flushOutbox();
        await reconcileOnboarding();
      } else {
        await flushOutbox();
      }
      if (trainingSetupInProgress) {
        setSynced(new Date().toISOString());
        return;
      }
      await refreshRulesetIfNeeded();
      await runFullSync();
      await registerPushTokenIfPossible();
      setSynced(new Date().toISOString());
    } catch {
      setError("sync_failed");
    }
  }, [setError, setStatus, setSynced]);

  useEffect(() => {
    void syncNow();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void syncNow();
      }
    });
    // External system: OS connectivity changes flip the offline banner without waiting for a sync.
    const networkSub = Network.addNetworkStateListener((state) => {
      if (!state.isConnected || state.isInternetReachable === false) {
        setStatus("offline");
        return;
      }
      void syncNow();
    });
    return () => {
      sub.remove();
      networkSub.remove();
    };
  }, [syncNow, setStatus]);

  return { syncNow };
};
