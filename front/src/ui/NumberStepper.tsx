// React
import { useMemo, useState } from "react";
// React Native
import { Pressable, StyleSheet, TextInput, View } from "react-native";

// Components
import { Icon } from "@/ui/Icon";
import { Text } from "@/ui/Text";
import { AppIcons } from "@/ui/icons";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type NumberStepperProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  decimals?: number;
  unit?: string;
  decrementLabel: string;
  incrementLabel: string;
  testID?: string;
};

const roundTo = (value: number, decimals: number): number => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export const NumberStepper = ({
  label,
  value,
  onChange,
  min,
  max,
  step,
  decimals = 0,
  unit,
  decrementLabel,
  incrementLabel,
  testID,
}: NumberStepperProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [draft, setDraft] = useState<string | null>(null);
  const display = draft ?? value.toFixed(decimals);

  const commit = (raw: string): void => {
    const parsed = Number(raw.replace(",", "."));
    setDraft(null);
    if (Number.isNaN(parsed)) {
      return;
    }
    onChange(clamp(roundTo(parsed, decimals), min, max));
  };

  const stepBy = (direction: 1 | -1): void => {
    onChange(clamp(roundTo(value + direction * step, decimals), min, max));
  };

  const atMin = value <= min;
  const atMax = value >= max;
  const fieldName = unit ? `${label}, ${unit}` : label;
  const valueText = unit ? `${display} ${unit}` : display;

  return (
    <View style={styles.wrap} testID={testID}>
      <Text variant="labelLg" accessible={false}>
        {label}
      </Text>
      <View style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${decrementLabel} ${label}`}
          accessibilityState={{ disabled: atMin }}
          disabled={atMin}
          onPress={() => stepBy(-1)}
          android_ripple={{ color: theme.colors.border, borderless: true }}
          style={[styles.button, atMin ? styles.buttonDisabled : null]}
          testID={testID ? `${testID}-dec` : undefined}
        >
          <Icon icon={AppIcons.minus} size={20} />
        </Pressable>
        <TextInput
          accessibilityLabel={fieldName}
          accessibilityValue={{ text: valueText }}
          keyboardType="decimal-pad"
          value={display}
          onChangeText={setDraft}
          onBlur={() => commit(draft ?? display)}
          onSubmitEditing={() => commit(draft ?? display)}
          style={styles.input}
          testID={testID ? `${testID}-input` : undefined}
        />
        {unit ? (
          <Text variant="meta" muted accessible={false}>
            {unit}
          </Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${incrementLabel} ${label}`}
          accessibilityState={{ disabled: atMax }}
          disabled={atMax}
          onPress={() => stepBy(1)}
          android_ripple={{ color: theme.colors.border, borderless: true }}
          style={[styles.button, atMax ? styles.buttonDisabled : null]}
          testID={testID ? `${testID}-inc` : undefined}
        >
          <Icon icon={AppIcons.plus} size={20} />
        </Pressable>
      </View>
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrap: { gap: theme.spacing.sm },
    controls: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm },
    button: {
      width: theme.layout.touchTarget,
      height: theme.layout.touchTarget,
      borderRadius: theme.radius.pill,
      borderWidth: 1,
      borderColor: theme.colors.borderStrong,
      alignItems: "center",
      justifyContent: "center",
    },
    buttonDisabled: { opacity: 0.4 },
    input: {
      flex: 1,
      minHeight: theme.layout.touchTarget,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.md,
      paddingHorizontal: theme.spacing.lg,
      textAlign: "center",
      fontFamily: theme.typography.h3.fontFamily,
      fontSize: theme.typography.h3.fontSize,
      color: theme.colors.foreground,
      backgroundColor: theme.colors.card,
    },
  });
