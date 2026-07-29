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
  backgroundMuted: "#F4F6F8",
  card: "#FFFFFF",
  foreground: "#111827",
  foregroundMuted: "#5B6472",
  foregroundFaint: "#9AA3AF",
  primary: "#0E7C86",
  primaryPressed: "#0A616A",
  onPrimary: "#FFFFFF",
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
  border: "#E5E8EC",
  borderStrong: "#CBD2DA",
  focusRing: "#0E7C86",
};

export const darkColors: SemanticColors = {
  background: "#0F1417",
  backgroundMuted: "#161C21",
  card: "#1A2127",
  foreground: "#ECEFF2",
  foregroundMuted: "#A7B0B8",
  foregroundFaint: "#6C767E",
  primary: "#3AB5BF",
  primaryPressed: "#2C9AA3",
  onPrimary: "#04211F",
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
  border: "#2A333B",
  borderStrong: "#3A454E",
  focusRing: "#3AB5BF",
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
