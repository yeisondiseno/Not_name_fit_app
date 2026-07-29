// React
import { useMemo, type ReactNode } from "react";
// React Native
import { Text as RNText, type TextProps as RNTextProps, StyleSheet } from "react-native";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type AppTextProps = RNTextProps & {
  variant?: keyof Theme["typography"];
  muted?: boolean;
  children: ReactNode;
};

export const Text = ({
  variant = "body",
  muted = false,
  style,
  children,
  ...rest
}: AppTextProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <RNText
      style={[
        styles.base,
        theme.typography[variant],
        muted ? styles.muted : styles.foreground,
        style,
      ]}
      allowFontScaling
      {...rest}
    >
      {children}
    </RNText>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    base: {
      color: theme.colors.foreground,
    },
    foreground: {
      color: theme.colors.foreground,
    },
    muted: {
      color: theme.colors.foregroundMuted,
    },
  });
