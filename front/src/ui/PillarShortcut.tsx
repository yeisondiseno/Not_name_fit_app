// React Native
import { Pressable, StyleSheet } from "react-native";
// Libraries
import type { IconData } from "@lineiconshq/free-icons";

// Components
import { Icon } from "@/ui/Icon";
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types (module-local)
type PillarShortcutProps = {
  icon: IconData;
  label: string;
  onPress: () => void;
};

export const PillarShortcut = ({ icon, label, onPress }: PillarShortcutProps) => {
  const theme = useTheme();
  const styles = makeStyles(theme);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed ? styles.pressed : null]}
    >
      <Icon icon={icon} size={28} color={theme.colors.primaryOnSurface} />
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
