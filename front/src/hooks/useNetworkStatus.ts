// React
import { useEffect, useState } from "react";
// Libraries
import * as Network from "expo-network";

export const useNetworkStatus = (): { isOffline: boolean } => {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    let mounted = true;

    const refresh = async (): Promise<void> => {
      const state = await Network.getNetworkStateAsync();
      if (mounted) {
        setIsOffline(!(state.isConnected && state.isInternetReachable !== false));
      }
    };

    void refresh();
    const interval = setInterval(() => {
      void refresh();
    }, 15_000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  return { isOffline };
};
