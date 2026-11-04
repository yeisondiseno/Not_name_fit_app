// Components
import { Text } from "@/ui/Text";

type OnboardingProgressProps = {
  label: string;
  testID?: string;
};

export const OnboardingProgress = ({ label, testID }: OnboardingProgressProps) => (
  <Text variant="meta" muted testID={testID}>
    {label}
  </Text>
);
