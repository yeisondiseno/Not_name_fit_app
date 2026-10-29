// React
import { useMemo } from "react";
// React Native
import { Pressable, StyleSheet, View } from "react-native";

// Components
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type ChipOption<T extends string> = { value: T; label: string };

type ChipMultiSelectProps<T extends string> = {
  options: ChipOption<T>[];
  selected: T[];
  onChange: (values: T[]) => void;
  testID?: string;
};

export const ChipMultiSelect = <T extends string>({
  options,
  selected,
  onChange,
  testID,
}: ChipMultiSelectProps<T>) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View style={styles.wrap} testID={testID}>
      {options.map((option) => {
        const isOn = selected.includes(option.value);
        return (
          <Pressable
            key={option.value}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isOn }}
            accessibilityLabel={option.label}
            testID={testID ? `${testID}-${option.value}` : undefined}
            onPress={() =>
              onChange(
                isOn
                  ? selected.filter((value) => value !== option.value)
                  : [...selected, option.value],
              )
            }
            style={[styles.chip, isOn ? styles.chipOn : null]}
          >
            <Text
              variant="label"
              accessible={false}
              style={isOn ? styles.onText : styles.offText}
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
    wrap: { flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm },
    chip: {
      minHeight: theme.layout.touchTarget,
      borderRadius: theme.radius.pill,
      borderWidth: 1,
      borderColor: theme.colors.borderStrong,
      backgroundColor: theme.colors.card,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: theme.spacing.lg,
    },
    chipOn: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primaryOnSurface,
      borderWidth: 2,
    },
    offText: { color: theme.colors.foregroundMuted },
    onText: { color: theme.colors.onPrimary },
  });
