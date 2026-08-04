// React
import { useEffect, type ReactNode } from "react";
// Libraries
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";

// Utils
import "@/i18n";
import { setAppLocale } from "@/i18n";
import { useAppFonts } from "@/ui/theme/fonts";
import { ThemeProvider } from "@/ui/theme/ThemeProvider";
import { useLocaleStore, useThemeStore } from "@/stores/appStores";

// Navigation
import { RootNavigator } from "@/navigation/RootNavigator";

// Components
import { SyncLifecycle } from "@/components/SyncLifecycle";
import { Skeleton } from "@/ui/Skeleton";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";

const queryClient = new QueryClient();

export { queryClient };

type AppProvidersProps = Readonly<{
  children?: ReactNode;
}>;

const FontGate = ({ children }: Readonly<{ children: ReactNode }>) => {
  const { loaded, families } = useAppFonts();
  const themeOverride = useThemeStore((state) => state.themeOverride);
  const setThemeOverride = useThemeStore((state) => state.setThemeOverride);
  const localeOverride = useLocaleStore((state) => state.localeOverride);

  useEffect(() => {
    if (localeOverride) {
      setAppLocale(localeOverride);
    }
  }, [localeOverride]);

  if (!loaded) {
    return (
      <ScreenScroll>
        <Skeleton height={32} width="50%" />
        <Skeleton height={100} />
      </ScreenScroll>
    );
  }

  return (
    <ThemeProvider
      fonts={families}
      themeOverride={themeOverride}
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
