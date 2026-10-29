// React
import { useMemo } from "react";
// Libraries
import { NavigationContainer, DarkTheme, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import { useTranslation } from "react-i18next";

// Hooks
import { useBootstrapSession } from "@/hooks/useBootstrapSession";

// Navigation
import { AuthStack } from "@/navigation/AuthStack";
import { MainTabs } from "@/navigation/MainTabs";
import { OnboardingStack } from "@/navigation/OnboardingStack";

// Screens
import { BlockedScreen } from "@/app/blocked/BlockedScreen";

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

const branchFor = (accountState: string): keyof RootStackParamList => {
  const branches: Record<string, keyof RootStackParamList> = {
    signed_out: "Auth",
    onboarding: "Onboarding",
    blocked: "Blocked",
    active: "Main",
    active_limited: "Main",
  };
  return branches[accountState] ?? "Auth";
};

export const RootNavigator = () => {
  const theme = useTheme();
  const { t } = useTranslation("onboarding");
  const { ready } = useBootstrapSession();
  const accountState = useSessionStore((state) => state.accountState);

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

  const branch = branchFor(accountState);

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={theme.scheme === "dark" ? "light" : "dark"} />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {branch === "Main" ? <Stack.Screen name="Main" component={MainTabs} /> : null}
        {branch === "Onboarding" ? (
          <Stack.Screen name="Onboarding" component={OnboardingStack} />
        ) : null}
        {branch === "Blocked" ? (
          <Stack.Screen name="Blocked" component={BlockedScreen} options={{ title: t("blockedTitle") }} />
        ) : null}
        {branch === "Auth" ? <Stack.Screen name="Auth" component={AuthStack} /> : null}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
