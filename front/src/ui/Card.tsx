// React
import { useMemo, type ReactNode } from "react";
// React Native
import { StyleSheet, View, type ViewProps } from "react-native";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type CardProps = ViewProps & {
  children: ReactNode;
  elevated?: boolean;
};

export const Card = ({ children, elevated = false, style, ...rest }: CardProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View style={[styles.card, elevated ? theme.elevation(1) : null, style]} {...rest}>
      {children}
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.card,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.xl,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
  });
