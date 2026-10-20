export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const layout = {
  screenPaddingH: 16,
  tabBarHeight: 56,
  headerContentHeight: 44,
  touchTarget: 48,
  contentMaxWidth: 640,
} as const;

export const zIndex = {
  base: 0,
  sticky: 10,
  tabBar: 20,
  banner: 30,
  sheet: 40,
  modal: 50,
  toast: 60,
} as const;
