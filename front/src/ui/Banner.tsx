// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";

// Components
import { Icon } from "@/ui/Icon";
import { Text } from "@/ui/Text";
import { AppIcons } from "@/ui/icons";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type BannerVariant = "offline" | "info" | "warning";

type BannerProps = {
  message: string;
  variant?: BannerVariant;
  /** When true, announce as a live status (referral). Static hints stay silent. */
  live?: boolean;
};

// Constants
const variantStyle = {
  offline: { icon: "offline", tone: "foregroundMuted" },
  info: { icon: "syncRetry", tone: "info" },
  warning: { icon: "syncRetry", tone: "warning" },
} as const satisfies Record<
  BannerVariant,
  { icon: keyof typeof AppIcons; tone: keyof Theme["colors"] }
>;

/** Persistent, non-blocking status line that sits under the screen header. */
export const Banner = ({ message, variant = "offline", live = false }: BannerProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const { icon, tone } = variantStyle[variant];

  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityRole={variant === "warning" ? "alert" : "text"}
      accessibilityLabel={message}
      accessibilityLiveRegion={live ? "polite" : undefined}
    >
      <Icon
        icon={AppIcons[icon]}
        size={18}
        color={theme.colors[tone]}
        accessibilityLabel={undefined}
      />
      <Text variant="label" accessible={false} style={styles.text}>
        {message}
      </Text>
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrap: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
      backgroundColor: theme.colors.surfaceEmphasis,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.colors.border,
      paddingHorizontal: theme.layout.screenPaddingH,
      paddingVertical: theme.spacing.sm,
    },
    text: { flex: 1, color: theme.colors.foreground },
  });
