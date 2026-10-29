// React
import { useMemo } from "react";
// React Native
import { Pressable, StyleSheet, View } from "react-native";

// Components
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Constants
const MAX_STEPS_PER_ROW = 7;

type SliderProps = {
  label: string;
  value: number | null;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  /** Meaning of the lowest step, e.g. "Agotado". */
  minLabel?: string;
  /** Meaning of the highest step, e.g. "Con mucha energía". */
  maxLabel?: string;
  testID?: string;
  /** Use "h2" when the scale is the screen's main question (e.g. onboarding). */
  labelVariant?: "labelLg" | "h2";
};

const chunk = (items: number[], size: number): number[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, index * size + size),
  );

const roundStep = (value: number): number => Number(value.toFixed(4));

export const Slider = ({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  minLabel,
  maxLabel,
  testID,
  labelVariant = "labelLg",
}: SliderProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const count = Math.round((max - min) / step) + 1;
  const steps = Array.from({ length: count }, (_, index) => roundStep(min + index * step));
  const perRow = steps.length > MAX_STEPS_PER_ROW ? Math.ceil(steps.length / 2) : steps.length;
  const rows = chunk(steps, perRow);
  const hasAnchors = Boolean(minLabel ?? maxLabel);

  const stepA11yLabel = (step: number): string => {
    const anchor = ({ [min]: minLabel, [max]: maxLabel } as Record<number, string | undefined>)[step];
    return anchor ? `${step}, ${anchor}` : String(step);
  };

  return (
    <View style={styles.wrap} testID={testID}>
      <Text variant={labelVariant}>{label}</Text>
      <View style={styles.rows} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {rows.map((row) => (
          <View key={row[0]} style={styles.row}>
            {row.map((step) => {
              const selected = value !== null && roundStep(step) === roundStep(value);
              return (
                <Pressable
                  key={step}
                  testID={testID ? `${testID}-${step}` : undefined}
                  accessibilityRole="radio"
                  accessibilityLabel={stepA11yLabel(step)}
                  accessibilityState={{ checked: selected }}
                  onPress={() => onChange(step)}
                  android_ripple={{ color: theme.colors.border }}
                  style={[styles.step, selected ? styles.stepSelected : null]}
                >
                  <Text
                    variant="labelLg"
                    accessible={false}
                    style={selected ? styles.stepTextSelected : styles.stepText}
                  >
                    {step}
                  </Text>
                </Pressable>
              );
            })}
            {row.length < perRow
              ? Array.from({ length: perRow - row.length }, (_, index) => (
                  <View key={`spacer-${index}`} style={styles.spacer} />
                ))
              : null}
          </View>
        ))}
      </View>
      {hasAnchors ? (
        <View style={styles.anchors} importantForAccessibility="no-hide-descendants">
          <Text variant="meta" muted style={styles.anchorStart}>
            {minLabel}
          </Text>
          <Text variant="meta" muted style={styles.anchorEnd}>
            {maxLabel}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrap: { gap: theme.spacing.sm },
    rows: { gap: theme.spacing.sm },
    row: { flexDirection: "row", gap: theme.spacing.sm },
    step: {
      flex: 1,
      minHeight: theme.layout.touchTarget,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.borderStrong,
      backgroundColor: theme.colors.card,
      alignItems: "center",
      justifyContent: "center",
    },
    stepSelected: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primaryOnSurface,
      borderWidth: 2,
    },
    stepText: { color: theme.colors.foregroundMuted },
    stepTextSelected: { color: theme.colors.onPrimary },
    spacer: { flex: 1 },
    anchors: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: theme.spacing.lg,
    },
    anchorStart: { flex: 1 },
    anchorEnd: { flex: 1, textAlign: "right" },
  });
