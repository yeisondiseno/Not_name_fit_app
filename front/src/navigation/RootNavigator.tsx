// React
import { useMemo } from "react";
// Libraries
import { NavigationContainer, DarkTheme, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";

// Hooks
import { useBootstrapSession } from "@/hooks/useBootstrapSession";

// Navigation
import { MainTabs } from "@/navigation/MainTabs";
import { OnboardingStack } from "@/navigation/OnboardingStack";

// Components
import { Skeleton } from "@/ui/Skeleton";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";

// Utils
import { useSessionStore } from "@/stores/appStores";
import { useTheme } from "@/ui/theme/ThemeProvider";

// Types
import type { RootStackParamList } from "@/navigation/types";

const Stack = createNativeStackNavigator<RootStackParamList>();

const BootSplash = () => (
  <ScreenScroll safeAreaEdges={["top", "left", "right"]}>
    <Skeleton height={32} width="60%" />
    <Skeleton height={120} />
  </ScreenScroll>
);

export const RootNavigator = () => {
  const theme = useTheme();
  const { ready } = useBootstrapSession();
  const onboardingComplete = useSessionStore((state) => state.onboardingComplete);
  const userId = useSessionStore((state) => state.userId);

  const navTheme = useMemo(
    () => ({
      ...(theme.scheme === "dark" ? DarkTheme : DefaultTheme),
      colors: {
        ...(theme.scheme === "dark" ? DarkTheme.colors : DefaultTheme.colors),
        background: theme.colors.background,
        card: theme.colors.card,
        text: theme.colors.foreground,
        border: theme.colors.border,
        primary: theme.colors.primary,
      },
    }),
    [theme],
  );

  if (!ready) {
    return <BootSplash />;
  }

  const showMain = Boolean(userId && onboardingComplete);

  return (
    <NavigationContainer theme={navTheme}>
      {/* Status bar icons follow the app theme, not the OS one (the user can override it). */}
      <StatusBar style={theme.scheme === "dark" ? "light" : "dark"} />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {showMain ? (
          <Stack.Screen name="Main" component={MainTabs} />
        ) : (
          <Stack.Screen name="Onboarding" component={OnboardingStack} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
