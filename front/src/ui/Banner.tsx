// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";

// Components
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type BannerVariant = "offline" | "info" | "warning";

type BannerProps = {
  message: string;
  variant?: BannerVariant;
};

const variantToken = {
  offline: "warning",
  info: "info",
  warning: "warning",
} as const;

export const Banner = ({ message, variant = "offline" }: BannerProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme, variant), [theme, variant]);

  return (
    <View style={styles.wrap} accessibilityRole="text">
      <Text variant="label" style={styles.text}>
        {message}
      </Text>
    </View>
  );
};

const makeStyles = (theme: Theme, variant: BannerVariant) => {
  const token = variantToken[variant];
  const bg =
    token === "info"
      ? theme.colors.backgroundMuted
      : token === "warning"
        ? theme.colors.backgroundMuted
        : theme.colors.backgroundMuted;

  return StyleSheet.create({
    wrap: {
      backgroundColor: bg,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      paddingHorizontal: theme.layout.screenPaddingH,
      paddingVertical: theme.spacing.sm,
      zIndex: theme.zIndex.banner,
    },
    text: { color: theme.colors.foregroundMuted },
  });
};
