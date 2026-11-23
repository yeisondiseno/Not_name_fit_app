// React
import { useEffect, useState } from "react";

// Utils
import { getAccessToken } from "@/api/tokenStore";
import { getActiveUser } from "@/repositories/userRepository";
import { useSessionStore } from "@/stores/appStores";
import { hydrateFlagsFromCache, refreshFlags } from "@/flags/flags";
import { reconcileOnboarding } from "@/onboarding/reconcile";

export const useBootstrapSession = (): { ready: boolean } => {
  const [ready, setReady] = useState(false);
  const setSession = useSessionStore((state) => state.setSession);

  useEffect(() => {
    let mounted = true;

    void (async () => {
      await hydrateFlagsFromCache();
      const user = await getActiveUser();
      if (!mounted) {
        return;
      }
      if (user) {
        setSession({
          userId: user.id,
          clientId: user.clientId,
          identifier: user.identifier,
          onboardingComplete: user.onboardingComplete,
          consentGranted: Boolean(user.consentGrantedAt),
          accountState: user.accountState,
          onboardingStep: user.onboardingStep,
          onboardingVariant: user.onboardingVariant,
          analyticsId: user.analyticsId,
          trainingSetupStep: user.trainingSetupStep,
          trainingSetupCompletedAt: user.trainingSetupCompletedAt,
          foodSetupStep: user.foodSetupStep,
          foodSetupCompletedAt: user.foodSetupCompletedAt,
          sleepSetupStep: user.sleepSetupStep,
          sleepSetupCompletedAt: user.sleepSetupCompletedAt,
        });
      }
      setReady(true);
      const token = await getAccessToken();
      if (token) {
        await refreshFlags().catch(() => undefined);
        await reconcileOnboarding().catch(() => undefined);
        const { reconcileSetup } = await import("@/setup/reconcileSetup");
        await reconcileSetup().catch(() => undefined);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [setSession]);

  return { ready };
};
