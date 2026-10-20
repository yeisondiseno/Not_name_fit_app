// React
import { useMemo } from "react";
// React Native
import { Pressable, StyleSheet, View } from "react-native";

// Components
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type SegmentedOption<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  options: SegmentedOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
};

export const SegmentedControl = <T extends string>({
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option.value)}
            style={[styles.item, selected ? styles.selected : null]}
          >
            <Text variant="label" style={selected ? styles.selectedText : styles.text}>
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
      minHeight: theme.layout.touchTarget - theme.spacing.sm,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: theme.radius.sm,
      paddingHorizontal: theme.spacing.sm,
    },
    selected: {
      backgroundColor: theme.colors.card,
      borderWidth: 1,
      borderColor: theme.colors.borderStrong,
    },
    text: { color: theme.colors.foregroundMuted },
    selectedText: { color: theme.colors.foreground },
  });
