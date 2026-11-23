// React
import { useMemo, type ReactNode } from "react";
// React Native
import { StyleSheet, View } from "react-native";

// Components
import { Button } from "@/ui/Button";
import { OnboardingProgress } from "@/ui/OnboardingProgress";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type OnboardingScaffoldProps = {
  title: string;
  progressLabel?: string;
  children: ReactNode;
  continueLabel: string;
  onContinue: () => void;
  continueDisabled?: boolean;
  continueHint?: string;
  loading?: boolean;
  continueTestID?: string;
  screenTestID?: string;
  footer?: ReactNode;
};

export const OnboardingScaffold = ({
  title,
  progressLabel,
  children,
  continueLabel,
  onContinue,
  continueDisabled = false,
  continueHint,
  loading = false,
  continueTestID,
  screenTestID,
  footer,
}: OnboardingScaffoldProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View key={screenTestID ?? "onboarding-scaffold"} style={styles.root} testID={screenTestID}>
      <ScreenScroll
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showSyncBanner={false}
      >
        <Stack>
          {progressLabel ? (
            <OnboardingProgress label={progressLabel} testID="onboarding-progress" />
          ) : null}
          <Text variant="h1" accessibilityRole="header">
            {title}
          </Text>
          {children}
        </Stack>
      </ScreenScroll>
      <View style={styles.actions}>
        <Button
          label={continueLabel}
          testID={continueTestID}
          onPress={onContinue}
          disabled={continueDisabled}
          keepAccessible
          accessibilityHint={continueDisabled ? continueHint : undefined}
          loading={loading}
          fullWidth
        />
        {footer}
      </View>
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    root: {
      flex: 1,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: theme.spacing.lg,
    },
    actions: {
      paddingHorizontal: theme.layout.screenPaddingH,
      paddingBottom: theme.spacing.md,
      gap: theme.spacing.md,
      maxWidth: theme.layout.contentMaxWidth,
      alignSelf: "center",
      width: "100%",
    },
  });