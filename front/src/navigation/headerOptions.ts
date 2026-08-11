import type { Theme } from "@/ui/theme/ThemeProvider";

export const getCompactHeaderOptions = (theme: Theme) => ({
  headerStyle: { backgroundColor: theme.colors.background },
  headerTintColor: theme.colors.foreground,
  headerTitleStyle: {
    fontFamily: theme.typography.h3.fontFamily,
    fontSize: theme.typography.h3.fontSize,
  },
  headerShadowVisible: false,
  headerBackTitleVisible: false,
  headerLargeTitle: false,
  headerLargeTitleEnabled: false,
});
