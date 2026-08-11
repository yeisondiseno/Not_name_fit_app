// React
import { useMemo } from "react";
// React Native
import { Pressable, StyleSheet, View } from "react-native";

// Components
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type SliderProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
};

export const Slider = ({ label, value, min, max, onChange }: SliderProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const steps = Array.from({ length: max - min + 1 }, (_, index) => min + index);

  return (
    <View style={styles.wrap}>
      <Text variant="label">{label}</Text>
      <View style={styles.row}>
        {steps.map((step) => {
          const active = step <= value;
          const isCurrent = step === value;
          return (
            <Pressable
              key={step}
              accessibilityRole="adjustable"
              accessibilityLabel={`${label} ${step}`}
              onPress={() => onChange(step)}
              style={[
                styles.dot,
                active && !isCurrent ? styles.dotFilled : null,
                isCurrent ? styles.dotCurrent : null,
              ]}
            />
          );
        })}
      </View>
      <Text variant="meta" muted>
        {value}
      </Text>
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrap: { gap: theme.spacing.sm },
    row: { flexDirection: "row", gap: theme.spacing.sm, flexWrap: "wrap" },
    dot: {
      width: theme.layout.touchTarget - 12,
      height: theme.layout.touchTarget - 12,
      borderRadius: theme.radius.pill,
      borderWidth: 1,
      borderColor: theme.colors.borderStrong,
      backgroundColor: theme.colors.backgroundMuted,
    },
    dotFilled: {
      backgroundColor: theme.colors.secondary,
      borderColor: theme.colors.secondary,
    },
    dotCurrent: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
  });
