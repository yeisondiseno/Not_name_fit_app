// React
import { useMemo, type ReactNode } from "react";
// React Native
import { StyleSheet, View } from "react-native";

// Components
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type EmptyStateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export const EmptyState = ({ title, description, action }: EmptyStateProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View style={styles.wrap}>
      <Text variant="h3">{title}</Text>
      {description ? (
        <Text muted style={styles.description}>
          {description}
        </Text>
      ) : null}
      {action}
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrap: {
      alignItems: "center",
      gap: theme.spacing.md,
      paddingVertical: theme.spacing["2xl"],
    },
    description: { textAlign: "center" },
  });
