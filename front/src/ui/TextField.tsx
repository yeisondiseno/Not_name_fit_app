// React
import { useMemo } from "react";
// React Native
import { StyleSheet, TextInput, View, type TextInputProps } from "react-native";

// Components
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
  testID?: string;
};

export const TextField = ({ label, error, style, testID, ...rest }: TextFieldProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View style={styles.wrap}>
      <Text variant="label">{label}</Text>
      <TextInput
        testID={testID}
        style={[styles.input, style]}
        placeholderTextColor={theme.colors.foregroundFaint}
        {...rest}
      />
      {error ? (
        <Text variant="meta" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrap: { gap: theme.spacing.sm },
    input: {
      minHeight: theme.layout.touchTarget,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.md,
      paddingHorizontal: theme.spacing.lg,
      fontFamily: theme.typography.body.fontFamily,
      fontSize: theme.typography.body.fontSize,
      color: theme.colors.foreground,
      backgroundColor: theme.colors.card,
    },
    error: { color: theme.colors.danger },
  });
