// React
import { useMemo, type ReactNode } from "react";
// React Native
import { Text as RNText, type TextProps as RNTextProps, StyleSheet } from "react-native";

// Utils
import { useTheme } from "@/ui/theme/ThemeProvider";

type NumProps = RNTextProps & {
  variant?: "index" | "display" | "body" | "label";
  children: ReactNode;
};

export const Num = ({ variant = "body", style, children, ...rest }: NumProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(), []);
  const typo = variant === "index" ? theme.typography.index : theme.typography[variant];

  return (
    <RNText
      style={[typo, styles.tabular, style]}
      allowFontScaling={variant !== "index"}
      maxFontSizeMultiplier={variant === "index" ? 1.3 : undefined}
      {...rest}
    >
      {children}
    </RNText>
  );
};

const makeStyles = () =>
  StyleSheet.create({
    tabular: {
      fontVariant: ["tabular-nums"],
    },
  });
