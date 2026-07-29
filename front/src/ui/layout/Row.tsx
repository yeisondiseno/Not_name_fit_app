// React
import { useMemo, type ReactNode } from "react";
// React Native
import { StyleSheet, View, type ViewProps } from "react-native";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type RowProps = ViewProps & {
  children: ReactNode;
  gap?: "sm" | "md";
};

export const Row = ({ children, gap = "md", style, ...rest }: RowProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme, gap), [theme, gap]);

  return (
    <View style={[styles.row, style]} {...rest}>
      {children}
    </View>
  );
};

const makeStyles = (theme: Theme, gap: "sm" | "md") =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing[gap],
    },
  });
