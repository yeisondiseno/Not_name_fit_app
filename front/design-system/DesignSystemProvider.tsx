// React
import { useEffect, useState, type ReactNode } from "react";
// React Native
import { View } from "react-native";
// Libraries
import { SafeAreaProvider } from "react-native-safe-area-context";
// Utils
import { ThemeProvider, useTheme } from "@/ui/theme/ThemeProvider";
import type { FontFamilies } from "@/ui/theme/typography";
import type { ColorScheme } from "@/ui/theme/colors";

// The design-sync bundle has no font-loading step of its own — the same
// families useAppFonts() resolves at runtime, shipped instead as static
// @font-face rules in the uploaded fonts/ + tokens/fonts.css.
const FONT_FAMILIES: FontFamilies = {
  display: "PlusJakartaSans_700Bold",
  displaySemi: "PlusJakartaSans_600SemiBold",
  body: "Inter_400Regular",
  bodySemi: "Inter_600SemiBold",
};

type DesignSystemProviderProps = Readonly<{
  children: ReactNode;
  scheme?: ColorScheme;
}>;

// The app always renders on a themed screen background; a bare card preview
// (Text, Icon, Skeleton — no Card/View of its own) would otherwise sit on
// the design-sync pane's white capture background, where dark-theme
// foreground colors are nearly invisible.
const ThemedBackground = ({ children }: Readonly<{ children: ReactNode }>) => {
  const theme = useTheme();
  return (
    <View style={{ backgroundColor: theme.colors.background, padding: theme.spacing.md }}>{children}</View>
  );
};

export const DesignSystemProvider = ({ children, scheme = "dark" }: DesignSystemProviderProps) => {
  const [themeOverride, setThemeOverride] = useState<ColorScheme | "system">(scheme);

  // react-native-web injects <style id="react-native-stylesheet">. The
  // design-sync render checker matches its preview mount root by
  // `[id^="r"]`, and picks up this stylesheet tag first (document order
  // puts it in <head>, before the mount div) — its rules are inserted via
  // CSSOM, not textContent, so it reads as an empty "root" and the checker
  // reports a false [RENDER] root-empty. Renaming it removes the collision.
  useEffect(() => {
    const styleTag = document.getElementById("react-native-stylesheet");
    if (styleTag) {
      styleTag.id = "web-stylesheet";
    }
  }, []);

  return (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 375, height: 812 },
        insets: { top: 0, right: 0, bottom: 0, left: 0 },
      }}
    >
      <ThemeProvider
        fonts={FONT_FAMILIES}
        themeOverride={themeOverride}
        onThemeOverrideChange={setThemeOverride}
      >
        <ThemedBackground>{children}</ThemedBackground>
      </ThemeProvider>
    </SafeAreaProvider>
  );
};
