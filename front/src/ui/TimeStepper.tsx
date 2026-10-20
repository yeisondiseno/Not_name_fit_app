// React
import { useMemo } from "react";
// React Native
import { Pressable, StyleSheet, View } from "react-native";

// Components
import { Icon } from "@/ui/Icon";
import { Num } from "@/ui/Num";
import { Text } from "@/ui/Text";
import { AppIcons } from "@/ui/icons";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type TimeStepperProps = {
  label: string;
  /** "HH:MM", 24 h. */
  value: string;
  onChange: (value: string) => void;
  stepMinutes?: number;
  disabled?: boolean;
  decrementLabel: string;
  incrementLabel: string;
};

// Constants
const MINUTES_PER_DAY = 24 * 60;

const toMinutes = (value: string): number => {
  const [hours = 0, minutes = 0] = value.split(":").map(Number);
  return (hours * 60 + minutes) % MINUTES_PER_DAY;
};

const toHHMM = (total: number): string => {
  const wrapped = ((total % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hours = String(Math.floor(wrapped / 60)).padStart(2, "0");
  const minutes = String(wrapped % 60).padStart(2, "0");
  return `${hours}:${minutes}`;
};

/** Picks a time with − / + steps, so the value can never be malformed. */
export const TimeStepper = ({
  label,
  value,
  onChange,
  stepMinutes = 30,
  disabled = false,
  decrementLabel,
  incrementLabel,
}: TimeStepperProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const current = toMinutes(value);

  const step = (direction: 1 | -1): void => {
    onChange(toHHMM(current + direction * stepMinutes));
  };

  return (
    <View
      style={[styles.wrap, disabled ? styles.disabled : null]}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: value }}
      accessibilityState={{ disabled }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(event) => step(event.nativeEvent.actionName === "increment" ? 1 : -1)}
    >
      <Text variant="labelLg" style={styles.label}>
        {label}
      </Text>
      <View style={styles.controls}>
        <Pressable
          accessibilityLabel={decrementLabel}
          onPress={() => step(-1)}
          disabled={disabled}
          android_ripple={{ color: theme.colors.border, borderless: true }}
          style={styles.button}
        >
          <Icon icon={AppIcons.minus} size={20} />
        </Pressable>
        <Num variant="label" style={styles.value}>
          {value}
        </Num>
        <Pressable
          accessibilityLabel={incrementLabel}
          onPress={() => step(1)}
          disabled={disabled}
          android_ripple={{ color: theme.colors.border, borderless: true }}
          style={styles.button}
        >
          <Icon icon={AppIcons.plus} size={20} />
        </Pressable>
      </View>
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrap: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.md,
      minHeight: 56,
    },
    disabled: { opacity: 0.5 },
    label: { flex: 1 },
    controls: { flexDirection: "row", alignItems: "center", gap: theme.spacing.xs },
    button: {
      width: theme.layout.touchTarget,
      height: theme.layout.touchTarget,
      borderRadius: theme.radius.pill,
      borderWidth: 1,
      borderColor: theme.colors.borderStrong,
      alignItems: "center",
      justifyContent: "center",
    },
    value: {
      minWidth: 64,
      textAlign: "center",
      color: theme.colors.foreground,
      fontSize: theme.typography.h3.fontSize,
      lineHeight: theme.typography.h3.lineHeight,
    },
  });
