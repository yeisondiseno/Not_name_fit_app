// React
import { useEffect, type ReactNode } from "react";
// React Native
import { ActivityIndicator, View } from "react-native";
// Libraries
import { QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";

// Utils
import "@/i18n";
import { setAppLocale } from "@/i18n";
import { useAppFonts } from "@/ui/theme/fonts";
import { ThemeProvider } from "@/ui/theme/ThemeProvider";
import { useNightModeActive } from "@/hooks/useNightModeActive";
import { useLocaleStore, useThemeStore } from "@/stores/appStores";
import { queryClient } from "@/queryClient";

// Navigation
import { RootNavigator } from "@/navigation/RootNavigator";

// Components
import { SyncLifecycle } from "@/components/SyncLifecycle";

type AppProvidersProps = Readonly<{
  children?: ReactNode;
}>;

const FontGate = ({ children }: Readonly<{ children: ReactNode }>) => {
  const { loaded, families } = useAppFonts();
  const themeOverride = useThemeStore((state) => state.themeOverride);
  const setThemeOverride = useThemeStore((state) => state.setThemeOverride);
  const localeOverride = useLocaleStore((state) => state.localeOverride);
  const nightModeActive = useNightModeActive();

  useEffect(() => {
    if (localeOverride) {
      setAppLocale(localeOverride);
    }
  }, [localeOverride]);

  if (!loaded) {
    // No ThemeProvider yet at this point, so this fallback must not use themed components.
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <ThemeProvider
      fonts={families}
      themeOverride={themeOverride}
      nightModeActive={nightModeActive}
      onThemeOverrideChange={setThemeOverride}
    >
      {children}
    </ThemeProvider>
  );
};

export const AppProviders = ({ children }: AppProvidersProps) => (
  <GestureHandlerRootView style={{ flex: 1 }}>
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <FontGate>
          {children ?? (
            <>
              <SyncLifecycle />
              <RootNavigator />
            </>
          )}
        </FontGate>
      </QueryClientProvider>
    </SafeAreaProvider>
  </GestureHandlerRootView>
);
