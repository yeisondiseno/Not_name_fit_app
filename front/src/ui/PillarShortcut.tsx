// React
import { useMemo } from "react";
// React Native
import { Pressable, StyleSheet } from "react-native";

// Components
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type PillarShortcutProps = {
  emoji: string;
  label: string;
  onPress: () => void;
};

export const PillarShortcut = ({ emoji, label, onPress }: PillarShortcutProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed ? styles.pressed : null]}
    >
      <Text variant="h2">{emoji}</Text>
      <Text variant="label">{label}</Text>
    </Pressable>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    card: {
      flex: 1,
      minHeight: theme.layout.touchTarget * 2,
      backgroundColor: theme.colors.card,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.sm,
      padding: theme.spacing.md,
    },
    pressed: { opacity: 0.9 },
  });
