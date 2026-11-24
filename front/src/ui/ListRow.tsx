// React
import { useMemo } from "react";
// React Native
import { Pressable, StyleSheet, View } from "react-native";
// Libraries
import type { IconData } from "@lineiconshq/free-icons";

// Components
import { Icon } from "@/ui/Icon";
import { Text } from "@/ui/Text";
import { AppIcons } from "@/ui/icons";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type ListRowProps = {
  icon: IconData;
  title: string;
  supporting?: string;
  /** Marks the row's task as finished for today. */
  done?: boolean;
  /** Draws attention to the next thing to do. */
  emphasized?: boolean;
  disabled?: boolean;
  /** Hairline above the row, for rows after the first in a list. */
  divider?: boolean;
  /** Accordion header state, announced by screen readers. */
  expanded?: boolean;
  onPress: () => void;
  testID?: string;
};

/** Material list item: leading icon, title + supporting text, trailing status. 56dp+. */
export const ListRow = ({
  icon,
  title,
  supporting,
  done = false,
  emphasized = false,
  disabled = false,
  divider = false,
  expanded,
  onPress,
  testID,
}: ListRowProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const iconColor = done ? theme.colors.success : theme.colors.primaryOnSurface;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={supporting ? `${title}. ${supporting}` : title}
      accessibilityState={{ disabled, expanded }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      android_ripple={{ color: theme.colors.border }}
      style={({ pressed }) => [
        styles.row,
        divider ? styles.divider : null,
        emphasized ? styles.rowEmphasized : null,
        pressed ? styles.pressed : null,
        disabled ? styles.disabled : null,
      ]}
    >
      <View
        style={[
          styles.leading,
          emphasized ? styles.leadingEmphasized : null,
          done ? styles.leadingDone : null,
        ]}
      >
        <Icon icon={done ? AppIcons.check : icon} size={20} color={iconColor} />
      </View>
      <View style={styles.body}>
        <Text variant="labelLg" accessible={false}>
          {title}
        </Text>
        {supporting ? (
          <Text variant="meta" muted accessible={false}>
            {supporting}
          </Text>
        ) : null}
      </View>
      {!disabled ? <Icon icon={AppIcons.chevron} size={18} color={theme.colors.foregroundFaint} /> : null}
    </Pressable>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.lg,
      minHeight: 64,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
    },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.border },
    rowEmphasized: { backgroundColor: theme.colors.surfaceEmphasis },
    pressed: { opacity: 0.85 },
    disabled: { opacity: 0.55 },
    leading: {
      width: 36,
      height: 36,
      borderRadius: theme.radius.pill,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.backgroundMuted,
    },
    leadingEmphasized: { backgroundColor: theme.colors.card },
    leadingDone: { backgroundColor: "transparent", borderWidth: 1, borderColor: theme.colors.border },
    body: { flex: 1, gap: 2 },
  });
