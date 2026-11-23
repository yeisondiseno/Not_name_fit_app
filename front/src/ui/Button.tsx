// React
import { useMemo, type ReactNode } from "react";
// React Native
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type PressableProps,
  type ViewStyle,
} from "react-native";

// Components
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type ButtonVariant = "primary" | "secondary" | "ghost";

// Constants
const contentColorKey = {
  primary: "onPrimary",
  secondary: "primaryOnSurface",
  ghost: "primaryOnSurface",
} as const satisfies Record<ButtonVariant, keyof Theme["colors"]>;

type ButtonProps = PressableProps & {
  label: string;
  variant?: ButtonVariant;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: ReactNode;
  testID?: string;
  /** Keep the control in the AT tree when disabled (WCAG 2.4.3 / A11Y-007). */
  keepAccessible?: boolean;
};

export const Button = ({
  label,
  variant = "primary",
  loading = false,
  fullWidth = false,
  disabled,
  keepAccessible = false,
  icon,
  style,
  testID,
  onPress,
  accessibilityHint,
  accessibilityState,
  ...rest
}: ButtonProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const isDisabled = Boolean(disabled) || loading;

  const containerStyle = [
    styles.base,
    styles[variant],
    fullWidth ? styles.fullWidth : null,
    // No `overflow: "hidden"` on the container: on Android (Fabric) a clipped view whose
    // border/background changes (disabled → enabled) stops painting its label.
    disabled && !loading && variant === "primary" ? styles.disabledPrimary : null,
    style as ViewStyle,
  ];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading, ...accessibilityState }}
      testID={testID}
      disabled={isDisabled && !keepAccessible}
      onPress={isDisabled && !keepAccessible ? undefined : onPress}
      android_ripple={{ color: theme.colors.border }}
      style={({ pressed }) => [
        ...containerStyle,
        pressed && !isDisabled ? styles.pressed : null,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator
          accessible={false}
          color={theme.colors[contentColorKey[variant]]}
        />
      ) : (
        <>
          {icon}
          <Text
            variant="labelLg"
            accessible={false}
            style={{
              color: isDisabled ? theme.colors.foregroundFaint : theme.colors[contentColorKey[variant]],
            }}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    base: {
      minHeight: theme.layout.touchTarget,
      borderRadius: theme.radius.md,
      paddingHorizontal: theme.spacing.lg,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.sm,
    },
    fullWidth: { alignSelf: "stretch" },
    primary: { backgroundColor: theme.colors.primary },
    secondary: {
      backgroundColor: "transparent",
      borderWidth: 1,
      borderColor: theme.colors.borderStrong,
    },
    ghost: { backgroundColor: "transparent" },
    pressed: { opacity: 0.85 },
    disabledPrimary: {
      backgroundColor: theme.colors.backgroundMuted,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
  });
