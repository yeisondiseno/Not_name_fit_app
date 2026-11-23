// React
import { useMemo } from "react";
// React Native
import { Pressable, StyleSheet, View } from "react-native";

// Components
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type WeekdayChipsProps = {
  labels: string[];
  /** Unique names for AT (Monday…Sunday). Visual `labels` may stay one letter. */
  a11yLabels?: string[];
  selected: number[];
  onChange: (weekdays: number[]) => void;
  maxSelected?: number;
  testID?: string;
};

export const WeekdayChips = ({
  labels,
  a11yLabels,
  selected,
  onChange,
  maxSelected,
  testID,
}: WeekdayChipsProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View style={styles.row} testID={testID}>
      {labels.map((label, index) => {
        const weekday = index + 1;
        const isOn = selected.includes(weekday);
        return (
          <Pressable
            key={weekday}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isOn }}
            accessibilityLabel={a11yLabels?.[index] ?? label}
            testID={testID ? `${testID}-${weekday}` : undefined}
            onPress={() => {
              if (
                !isOn &&
                maxSelected !== undefined &&
                selected.length >= maxSelected
              ) {
                return;
              }
              onChange(
                isOn ? selected.filter((day) => day !== weekday) : [...selected, weekday].sort(),
              );
            }}
            style={[styles.chip, isOn ? styles.chipOn : null]}
          >
            <Text
              variant="label"
              accessible={false}
              style={isOn ? styles.onText : styles.offText}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    row: { flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm },
    chip: {
      minWidth: theme.layout.touchTarget,
      minHeight: theme.layout.touchTarget,
      borderRadius: theme.radius.pill,
      borderWidth: 1,
      borderColor: theme.colors.borderStrong,
      backgroundColor: theme.colors.card,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: theme.spacing.sm,
    },
    chipOn: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primaryOnSurface,
      borderWidth: 2,
    },
    offText: { color: theme.colors.foregroundMuted },
    onText: { color: theme.colors.onPrimary },
  });
