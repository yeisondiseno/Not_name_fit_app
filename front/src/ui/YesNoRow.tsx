// React
import { useMemo } from "react";
// React Native
import { Pressable, StyleSheet, View } from "react-native";

// Components
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type YesNoRowProps = {
  label: string;
  value: boolean | null;
  onChange: (value: boolean) => void;
  yesLabel: string;
  noLabel: string;
  unansweredLabel?: string;
  hint?: string;
  testID?: string;
};

export const YesNoRow = ({
  label,
  value,
  onChange,
  yesLabel,
  noLabel,
  unansweredLabel,
  hint,
  testID,
}: YesNoRowProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const unanswered = value === null ? unansweredLabel : undefined;

  return (
    <View style={styles.wrap} testID={testID}>
      <Text variant="body" accessible={false}>
        {label}
      </Text>
      <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={label}>
        <Pressable
          accessibilityRole="radio"
          accessibilityState={{ checked: value === true }}
          accessibilityLabel={[label, yesLabel, unanswered].filter(Boolean).join(", ")}
          accessibilityHint={hint}
          testID={testID ? `${testID}-yes` : undefined}
          onPress={() => onChange(true)}
          style={[styles.choice, value === true ? styles.choiceSelected : null]}
        >
          <Text
            variant="labelLg"
            accessible={false}
            style={value === true ? styles.selectedText : styles.text}
          >
            {yesLabel}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="radio"
          accessibilityState={{ checked: value === false }}
          accessibilityLabel={[label, noLabel, unanswered].filter(Boolean).join(", ")}
          accessibilityHint={hint}
          testID={testID ? `${testID}-no` : undefined}
          onPress={() => onChange(false)}
          style={[styles.choice, value === false ? styles.choiceSelected : null]}
        >
          <Text
            variant="labelLg"
            accessible={false}
            style={value === false ? styles.selectedText : styles.text}
          >
            {noLabel}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrap: { gap: theme.spacing.sm },
    row: { flexDirection: "row", gap: theme.spacing.sm },
    choice: {
      flex: 1,
      minHeight: theme.layout.touchTarget,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.borderStrong,
      backgroundColor: theme.colors.card,
      alignItems: "center",
      justifyContent: "center",
    },
    choiceSelected: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primaryOnSurface,
      borderWidth: 2,
    },
    text: { color: theme.colors.foregroundMuted },
    selectedText: { color: theme.colors.onPrimary },
  });
