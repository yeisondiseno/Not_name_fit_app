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
};

export const lightColors: SemanticColors = {
  background: "#FFFFFF",
  backgroundMuted: "#F0FCFD",
  card: "#FFFFFF",
  foreground: "#111827",
  foregroundMuted: "#5B6472",
  foregroundFaint: "#9AA3AF",
  primary: "#4CE0ED",
  primaryPressed: "#3BC4D0",
  onPrimary: "#04211F",
  primaryOnSurface: "#087880",
  secondary: "#ED4CE0",
  secondaryPressed: "#D43BC8",
  onSecondary: "#2A0428",
  secondaryOnSurface: "#B832A8",
  tertiary: "#E0ED4C",
  tertiaryPressed: "#C8D43B",
  onTertiary: "#2A2E04",
  tertiaryOnSurface: "#6B7514",
  bandGreen: "#2E9E6B",
  onBandGreen: "#FFFFFF",
  bandRed: "#C4553B",
  onBandRed: "#FFFFFF",
  bandYellow: "#D9A400",
  onBandYellow: "#3A2E00",
  success: "#2E9E6B",
  warning: "#D9A400",
  danger: "#DC2626",
  info: "#2563EB",
  border: "#E0F7FA",
  borderStrong: "#C8EFF4",
  focusRing: "#4CE0ED",
};

export const darkColors: SemanticColors = {
  background: "#0F1417",
  backgroundMuted: "#141A1E",
  card: "#1A2127",
  foreground: "#ECEFF2",
  foregroundMuted: "#A7B0B8",
  foregroundFaint: "#6C767E",
  primary: "#4CE0ED",
  primaryPressed: "#3BC4D0",
  onPrimary: "#04211F",
  primaryOnSurface: "#4CE0ED",
  secondary: "#D945D4",
  secondaryPressed: "#C038BE",
  onSecondary: "#2A0428",
  secondaryOnSurface: "#ED4CE0",
  tertiary: "#CAD643",
  tertiaryPressed: "#B5C03A",
  onTertiary: "#2A2E04",
  tertiaryOnSurface: "#E0ED4C",
  bandGreen: "#4CB98A",
  onBandGreen: "#04211A",
  bandRed: "#E07A62",
  onBandRed: "#2A0F08",
  bandYellow: "#E7BE3A",
  onBandYellow: "#241C00",
  success: "#4CB98A",
  warning: "#E7BE3A",
  danger: "#F87171",
  info: "#60A5FA",
  border: "#243038",
  borderStrong: "#2E3A42",
  focusRing: "#4CE0ED",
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
