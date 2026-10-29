// Types (module-local)
export type ColorScheme = "light" | "dark";

export type SemanticColors = {
  background: string;
  backgroundMuted: string;
  card: string;
  foreground: string;
  foregroundMuted: string;
  foregroundFaint: string;
  primary: string;
  primaryPressed: string;
  onPrimary: string;
  primaryOnSurface: string;
  secondary: string;
  secondaryPressed: string;
  onSecondary: string;
  secondaryOnSurface: string;
  tertiary: string;
  tertiaryPressed: string;
  onTertiary: string;
  tertiaryOnSurface: string;
  bandGreen: string;
  onBandGreen: string;
  bandYellow: string;
  onBandYellow: string;
  bandRed: string;
  onBandRed: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
  border: string;
  borderStrong: string;
  focusRing: string;
  inverseSurface: string;
  onInverseSurface: string;
  inversePrimary: string;
  surfaceEmphasis: string;
};

export const lightColors: SemanticColors = {
  background: "#FAF8F5",
  backgroundMuted: "#F2EEE8",
  card: "#FFFFFF",
  foreground: "#1C1A17",
  foregroundMuted: "#5E5850",
  foregroundFaint: "#736C63",
  primary: "#3FBFCB",
  primaryPressed: "#35A9B4",
  onPrimary: "#062427",
  primaryOnSurface: "#0B6E76",
  secondary: "#B9789F",
  secondaryPressed: "#A4678C",
  onSecondary: "#2A0A1E",
  secondaryOnSurface: "#8A4870",
  tertiary: "#C9CF7A",
  tertiaryPressed: "#B5BB68",
  onTertiary: "#2A2E04",
  tertiaryOnSurface: "#5E6418",
  bandGreen: "#24855A",
  onBandGreen: "#FFFFFF",
  bandRed: "#B44C34",
  onBandRed: "#FFFFFF",
  bandYellow: "#D9A400",
  onBandYellow: "#3A2E00",
  success: "#1F7A52",
  warning: "#B88A00",
  danger: "#DC2626",
  info: "#2563EB",
  border: "#E6E0D8",
  // ≥ 3:1 vs card/background (WCAG 1.4.11). Previous #D4CCC1 was ~1.6:1.
  borderStrong: "#7A7368",
  focusRing: "#0B6E76",
  inverseSurface: "#2A2723",
  onInverseSurface: "#F4F0EA",
  inversePrimary: "#5CCBD5",
  surfaceEmphasis: "#F2EEE8",
};

export const darkColors: SemanticColors = {
  background: "#141311",
  backgroundMuted: "#1B1916",
  card: "#211F1B",
  foreground: "#EEEAE4",
  foregroundMuted: "#B3ACA2",
  foregroundFaint: "#8F887E",
  primary: "#5CCBD5",
  primaryPressed: "#4DB6C0",
  onPrimary: "#062427",
  primaryOnSurface: "#6FD3DC",
  secondary: "#C48AAE",
  secondaryPressed: "#B07A9B",
  onSecondary: "#2A0A1E",
  secondaryOnSurface: "#D9A3C4",
  tertiary: "#C4CA78",
  tertiaryPressed: "#AFB566",
  onTertiary: "#2A2E04",
  tertiaryOnSurface: "#D6DC8C",
  bandGreen: "#4CB98A",
  onBandGreen: "#04211A",
  bandRed: "#E07A62",
  onBandRed: "#2A0F08",
  bandYellow: "#E7BE3A",
  onBandYellow: "#241C00",
  success: "#5FC796",
  warning: "#E7BE3A",
  danger: "#F87171",
  info: "#60A5FA",
  border: "#2E2B26",
  // ≥ 3:1 vs card #211F1B (WCAG 1.4.11). Previous #3A362F was ~1.4:1.
  borderStrong: "#8A8378",
  focusRing: "#6FD3DC",
  inverseSurface: "#EEEAE4",
  onInverseSurface: "#1C1A17",
  inversePrimary: "#0B6E76",
  surfaceEmphasis: "#2C2924",
};

export const bandColorKey = {
  green: "bandGreen",
  yellow: "bandYellow",
  red: "bandRed",
} as const;

export const onBandColorKey = {
  green: "onBandGreen",
  yellow: "onBandYellow",
  red: "onBandRed",
} as const;
