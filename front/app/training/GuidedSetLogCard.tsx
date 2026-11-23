// Components
import { Card } from "@/ui/Card";
import { Text } from "@/ui/Text";
import { TextField } from "@/ui/TextField";
import { Stack } from "@/ui/layout/Stack";

// Types
import type { NextStepKind } from "@/training/nextStep";

export type GuidedSetDraft = {
  loadKg: string;
  reps: string;
  rir: string;
};

type GuidedSetLogCardProps = {
  exerciseLabel: string;
  stepKind: NextStepKind;
  draft: GuidedSetDraft;
  onChange: (patch: Partial<GuidedSetDraft>) => void;
  setTypeLabel: string;
  t: (key: string, options?: Record<string, unknown>) => string;
};

export const GuidedSetLogCard = ({
  exerciseLabel,
  stepKind,
  draft,
  onChange,
  setTypeLabel,
  t,
}: GuidedSetLogCardProps) => {
  const showLoad = stepKind === "working" || stepKind === "probe";
  return (
    <Card testID="guided-set-log-card">
      <Stack gap="md">
        <Text variant="labelLg" accessibilityRole="header">
          {exerciseLabel}
        </Text>
        <Text variant="meta">{setTypeLabel}</Text>
        {showLoad ? (
          <TextField
            label={t("detailLoad")}
            value={draft.loadKg}
            keyboardType="decimal-pad"
            onChangeText={(value) => onChange({ loadKg: value })}
          />
        ) : null}
        <TextField
          label={t("detailReps")}
          value={draft.reps}
          keyboardType="number-pad"
          onChangeText={(value) => onChange({ reps: value })}
        />
        {stepKind === "working" ? (
          <TextField
            label={t("detailRir")}
            value={draft.rir}
            keyboardType="number-pad"
            onChangeText={(value) => onChange({ rir: value })}
          />
        ) : null}
      </Stack>
    </Card>
  );
};