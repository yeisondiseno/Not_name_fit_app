// React
import { useMemo, type ReactNode } from "react";
// React Native
import { StyleSheet, View, type ViewProps } from "react-native";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type StackProps = ViewProps & {
  children: ReactNode;
  gap?: "md" | "lg" | "2xl";
};

export const Stack = ({ children, gap = "lg", style, ...rest }: StackProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme, gap), [theme, gap]);

  return (
    <View style={[styles.stack, style]} {...rest}>
      {children}
    </View>
  );
};

const makeStyles = (theme: Theme, gap: "md" | "lg" | "2xl") =>
  StyleSheet.create({
    stack: { gap: theme.spacing[gap] },
  });
