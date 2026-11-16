// React
import { useEffect, useState } from "react";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Text } from "@/ui/Text";
import { Stack } from "@/ui/layout/Stack";

// Utils
import { extendRest, restSecondsRemaining } from "@/training/restTimer";

type GuidedRestTimerProps = {
  endsAtMs: number | null;
  onDismiss: () => void;
  t: (key: string, options?: Record<string, unknown>) => string;
};

export const GuidedRestTimer = ({ endsAtMs, onDismiss, t }: GuidedRestTimerProps) => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [targetMs, setTargetMs] = useState(endsAtMs);

  useEffect(() => {
    setTargetMs(endsAtMs);
  }, [endsAtMs]);

  useEffect(() => {
    if (!targetMs) {
      return;
    }
    const timer = setInterval(() => setNowMs(Date.now()), 500);
    return () => clearInterval(timer);
  }, [targetMs]);

  if (!targetMs || nowMs >= targetMs) {
    return null;
  }

  const remaining = restSecondsRemaining(targetMs, nowMs);

  return (
    <Card testID="guided-rest-timer">
      <Stack gap="md">
        <Text variant="h2" accessibilityRole="timer">
          {t("guided.restSeconds", { defaultValue: "{{seconds}} s", seconds: remaining })}
        </Text>
        <Button
          label={t("guided.skipRest", { defaultValue: "Skip rest" })}
          testID="guided-skip-rest"
          variant="secondary"
          onPress={onDismiss}
        />
        <Button
          label={t("guided.extendRest", { defaultValue: "+15 s" })}
          testID="guided-extend-rest"
          variant="ghost"
          onPress={() => setTargetMs(extendRest(targetMs, 15))}
        />
      </Stack>
    </Card>
  );
};