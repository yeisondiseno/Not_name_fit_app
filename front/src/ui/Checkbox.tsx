// React
import { useMemo } from "react";
// React Native
import { Pressable, StyleSheet, View } from "react-native";

// Components
import { Icon } from "@/ui/Icon";
import { Text } from "@/ui/Text";
import { AppIcons } from "@/ui/icons";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type CheckboxProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  testID?: string;
};

export const Checkbox = ({ label, checked, onChange, disabled = false, testID }: CheckboxProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={disabled ? undefined : () => onChange(!checked)}
      android_ripple={{ color: theme.colors.border }}
      style={styles.row}
      testID={testID}
    >
      <View
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        style={[styles.box, checked ? styles.boxChecked : null]}
      >
        {checked ? <Icon icon={AppIcons.check} size={16} color={theme.colors.onPrimary} /> : null}
      </View>
      <Text variant="body" accessible={false} style={styles.label}>
        {label}
      </Text>
    </Pressable>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.md,
      minHeight: theme.layout.touchTarget,
    },
    box: {
      width: 24,
      height: 24,
      borderRadius: theme.radius.sm,
      borderWidth: 1,
      borderColor: theme.colors.borderStrong,
      backgroundColor: theme.colors.card,
      alignItems: "center",
      justifyContent: "center",
    },
    boxChecked: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primaryOnSurface,
      borderWidth: 2,
    },
    label: { flex: 1 },
  });
