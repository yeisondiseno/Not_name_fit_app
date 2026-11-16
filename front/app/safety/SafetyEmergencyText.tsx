// Components
import { Text } from "@/ui/Text";

// Utils
import { blockedSafetyHint, limitedSafetyHint, stopSymptomMessage } from "@/safety/safetyCopy";

type Variant = "stop_symptom" | "limited" | "blocked";

type SafetyEmergencyTextProps = {
  variant: Variant;
  testID?: string;
};

export const SafetyEmergencyText = ({ variant, testID }: SafetyEmergencyTextProps) => {
  const message =
    variant === "stop_symptom"
      ? stopSymptomMessage()
      : variant === "limited"
        ? limitedSafetyHint()
        : blockedSafetyHint();
  return (
    <Text variant="meta" testID={testID}>
      {message}
    </Text>
  );
};