// React
import { useMemo } from "react";
// React Native
import { Pressable, StyleSheet, View } from "react-native";

// Components
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type SegmentedOption<T extends string> = {
  value: T;
  label: string;
  accessibilityHint?: string;
};

type SegmentedControlProps<T extends string> = {
  options: SegmentedOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  /** Accessible name for the radiogroup (visible legend may be a sibling). */
  label?: string;
  /** Stacks options as full-width rows; use when labels are long or there are 3+ words. */
  vertical?: boolean;
  testID?: string;
};

export const SegmentedControl = <T extends string>({
  options,
  value,
  onChange,
  label,
  vertical = false,
  testID,
}: SegmentedControlProps<T>) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View
      style={[styles.row, vertical ? styles.column : null]}
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            testID={testID ? `${testID}-${option.value}` : undefined}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityHint={option.accessibilityHint}
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option.value)}
            style={[
              styles.item,
              vertical ? styles.itemVertical : null,
              selected ? styles.selected : null,
            ]}
          >
            <Text
              variant="label"
              accessible={false}
              style={selected ? styles.selectedText : styles.text}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      backgroundColor: theme.colors.backgroundMuted,
      borderRadius: theme.radius.md,
      padding: theme.spacing.xs,
      gap: theme.spacing.xs,
    },
    item: {
      flex: 1,
      minHeight: theme.layout.touchTarget,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: theme.radius.sm,
      paddingHorizontal: theme.spacing.sm,
    },
    column: { flexDirection: "column" },
    itemVertical: {
      flex: 0,
      minHeight: theme.layout.touchTarget,
      alignItems: "flex-start",
      paddingHorizontal: theme.spacing.lg,
    },
    selected: {
      backgroundColor: theme.colors.card,
      borderWidth: 2,
      borderColor: theme.colors.primaryOnSurface,
    },
    text: { color: theme.colors.foregroundMuted },
    selectedText: { color: theme.colors.foreground },
  });
