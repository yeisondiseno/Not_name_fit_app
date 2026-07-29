// React
import { useEffect, useState } from "react";

// Utils
import { getActiveUser } from "@/repositories/userRepository";
import { useSessionStore } from "@/stores/appStores";

export const useBootstrapSession = (): { ready: boolean } => {
  const [ready, setReady] = useState(false);
  const setSession = useSessionStore((state) => state.setSession);

  useEffect(() => {
    let mounted = true;

    void (async () => {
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
        });
      }
      setReady(true);
    })();

    return () => {
      mounted = false;
    };
  }, [setSession]);

  return { ready };
};
