// React
import type { ReactNode } from "react";

// Components
import { Button } from "@/ui/Button";
import { OnboardingProgress } from "@/ui/OnboardingProgress";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";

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
  footer,
}: OnboardingScaffoldProps) => (
  <ScreenScroll>
    <Stack>
      {progressLabel ? <OnboardingProgress label={progressLabel} testID="onboarding-progress" /> : null}
      <Text variant="h1" accessibilityRole="header">
        {title}
      </Text>
      {children}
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
    </Stack>
  </ScreenScroll>
);
