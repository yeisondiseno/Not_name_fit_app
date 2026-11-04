// React
import { useMemo } from "react";
// React Native
import { Pressable, StyleSheet, Switch, View } from "react-native";

// Components
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type SwitchRowProps = {
  label: string;
  supporting?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  testID?: string;
};

/** Settings row with a native Switch; the whole row toggles, as on Android settings. */
export const SwitchRow = ({ label, supporting, value, onValueChange, testID }: SwitchRowProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={supporting}
      accessibilityState={{ checked: value }}
      onPress={() => onValueChange(!value)}
      android_ripple={{ color: theme.colors.border }}
      style={styles.row}
      testID={testID}
    >
      <View style={styles.body}>
        <Text variant="labelLg">{label}</Text>
        {supporting ? (
          <Text variant="meta" muted>
            {supporting}
          </Text>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: theme.colors.borderStrong, true: theme.colors.primaryOnSurface }}
        thumbColor={value ? theme.colors.primary : theme.colors.foregroundFaint}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      />
    </Pressable>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.lg,
      minHeight: 56,
      paddingVertical: theme.spacing.sm,
    },
    body: { flex: 1, gap: 2 },
  });
