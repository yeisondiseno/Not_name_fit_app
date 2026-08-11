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

type ButtonProps = PressableProps & {
  label: string;
  variant?: ButtonVariant;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: ReactNode;
  testID?: string;
};

export const Button = ({
  label,
  variant = "primary",
  loading = false,
  fullWidth = false,
  disabled,
  icon,
  style,
  testID,
  ...rest
}: ButtonProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const isDisabled = disabled ?? loading;

  const containerStyle = [
    styles.base,
    styles[variant],
    fullWidth ? styles.fullWidth : null,
    isDisabled ? styles.disabled : null,
    style as ViewStyle,
  ];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={testID}
      disabled={isDisabled}
      style={({ pressed }) => [
        ...containerStyle,
        pressed && !isDisabled ? styles.pressed : null,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator
          color={
            variant === "primary"
              ? theme.colors.onPrimary
              : variant === "secondary"
                ? theme.colors.secondaryOnSurface
                : theme.colors.primaryOnSurface
          }
        />
      ) : (
        <>
          {icon}
          <Text
            variant="label"
            style={
              variant === "primary"
                ? styles.onPrimaryText
                : variant === "secondary"
                  ? styles.secondaryText
                  : styles.primaryText
            }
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
      backgroundColor: theme.colors.backgroundMuted,
      borderWidth: 1,
      borderColor: theme.colors.secondaryOnSurface,
    },
    ghost: { backgroundColor: "transparent" },
    pressed: { opacity: 0.88 },
    disabled: { opacity: 0.5 },
    onPrimaryText: { color: theme.colors.onPrimary },
    secondaryText: { color: theme.colors.secondaryOnSurface },
    primaryText: { color: theme.colors.primaryOnSurface },
  });
