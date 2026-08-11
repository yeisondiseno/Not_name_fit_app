// React
import { createContext, useContext, useMemo, type ReactNode } from "react";
// React Native
import { useColorScheme } from "react-native";

// Utils
import { darkColors, lightColors, nightColors, type ColorScheme, type SemanticColors } from "./colors";
import { getElevation, type ElevationLevel } from "./elevation";
import { buildTypography, type FontFamilies, type TypographyScale } from "./typography";
import { layout, radius, spacing, zIndex } from "./spacing";

export type ThemeOverride = "system" | "light" | "dark";

// Types (module-local)
export type Theme = {
  scheme: ColorScheme;
  colors: SemanticColors;
  typography: TypographyScale;
  spacing: typeof spacing;
  radius: typeof radius;
  layout: typeof layout;
  zIndex: typeof zIndex;
  elevation: (level: ElevationLevel) => ReturnType<typeof getElevation>;
};

type ThemeContextValue = {
  theme: Theme;
  themeOverride: ThemeOverride;
  setThemeOverride: (value: ThemeOverride) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

type ThemeProviderProps = Readonly<{
  children: ReactNode;
  fonts: FontFamilies;
  themeOverride: ThemeOverride;
  nightModeActive?: boolean;
  onThemeOverrideChange: (value: ThemeOverride) => void;
}>;

export const ThemeProvider = ({
  children,
  fonts,
  themeOverride,
  nightModeActive = false,
  onThemeOverrideChange,
}: ThemeProviderProps) => {
  const systemScheme = useColorScheme();
  const baseScheme: ColorScheme =
    themeOverride === "system" ? (systemScheme === "dark" ? "dark" : "light") : themeOverride;
  const scheme: ColorScheme = nightModeActive ? "night" : baseScheme;

  const theme = useMemo((): Theme => {
    const colors =
      scheme === "night" ? nightColors : scheme === "dark" ? darkColors : lightColors;
    return {
      scheme,
      colors,
      typography: buildTypography(fonts),
      spacing,
      radius,
      layout,
      zIndex,
      elevation: (level) => getElevation(scheme, level),
    };
  }, [scheme, fonts]);

  const value = useMemo(
    (): ThemeContextValue => ({
      theme,
      themeOverride,
      setThemeOverride: onThemeOverrideChange,
    }),
    [theme, themeOverride, onThemeOverrideChange],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): Theme => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx.theme;
};

export const useThemeControl = (): Pick<ThemeContextValue, "themeOverride" | "setThemeOverride"> => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useThemeControl must be used within ThemeProvider");
  }
  return { themeOverride: ctx.themeOverride, setThemeOverride: ctx.setThemeOverride };
};
