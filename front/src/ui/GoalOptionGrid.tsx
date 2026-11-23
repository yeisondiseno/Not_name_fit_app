// React
import { useMemo } from "react";
// React Native
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";

// Components
import { Icon } from "@/ui/Icon";
import { Text } from "@/ui/Text";

// Utils
import { GoalIcons } from "@/ui/icons";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { UserGoal } from "@/domain/types";

type GoalOption<T extends string> = {
  value: T;
  label: string;
  accessibilityHint?: string;
};

/** testID children use `${testID}-${value}` for Maestro (e.g. training-goal-health). */
type GoalOptionGridProps<T extends string> = {
  options: GoalOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  /** Accessible name for the radiogroup (visible legend may be a sibling). */
  label?: string;
  testID?: string;
};

const GRID_TWO_COL_BREAKPOINT = 380;

export const GoalOptionGrid = <T extends string>({
  options,
  value,
  onChange,
  label,
  testID,
}: GoalOptionGridProps<T>) => {
  const theme = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const columns = windowWidth >= GRID_TWO_COL_BREAKPOINT ? 3 : 2;
  const gap = theme.spacing.sm;
  const contentWidth = Math.min(
    windowWidth - theme.layout.screenPaddingH * 2,
    theme.layout.contentMaxWidth,
  );
  const tileWidth = (contentWidth - gap * (columns - 1)) / columns;
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View
      style={styles.wrap}
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      testID={testID}
    >
      {options.map((option) => {
        const selected = option.value === value;
        const goalIcon =
          option.value in GoalIcons ? GoalIcons[option.value as UserGoal] : GoalIcons.health;
        const iconColor = selected ? theme.colors.primaryOnSurface : theme.colors.foregroundMuted;

        return (
          <Pressable
            key={option.value}
            testID={testID ? `${testID}-${option.value}` : undefined}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityHint={option.accessibilityHint}
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.tile,
              { width: tileWidth },
              selected ? styles.tileSelected : null,
              pressed ? styles.tilePressed : null,
            ]}
          >
            <Icon icon={goalIcon} size={22} color={iconColor} />
            <Text
              variant="label"
              accessible={false}
              numberOfLines={2}
              style={[styles.label, selected ? styles.labelSelected : styles.labelDefault]}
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
    wrap: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      justifyContent: "center",
    },
    tile: {
      minHeight: theme.layout.touchTarget + theme.spacing.lg,
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.xs,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.md,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.borderStrong,
      backgroundColor: theme.colors.card,
    },
    tileSelected: {
      backgroundColor: theme.colors.card,
      borderWidth: 2,
      borderColor: theme.colors.primaryOnSurface,
    },
    tilePressed: {
      opacity: 0.92,
    },
    label: {
      textAlign: "center",
      width: "100%",
    },
    labelDefault: {
      color: theme.colors.foregroundMuted,
    },
    labelSelected: {
      color: theme.colors.foreground,
    },
  });