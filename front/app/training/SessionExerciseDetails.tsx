// Components
import { Card } from "@/ui/Card";
import { Text } from "@/ui/Text";
import { TextField } from "@/ui/TextField";
import { Stack } from "@/ui/layout/Stack";

// Types
import type { PlanExercise } from "@/plan/types";

export type DetailDraft = { loadKg: string; reps: string; rir: string };

type SessionExerciseDetailsProps = {
  exercises: PlanExercise[];
  details: Record<string, DetailDraft>;
  onChange: (exerciseId: string, patch: DetailDraft) => void;
  t: (key: string, options?: Record<string, unknown>) => string;
};

export const SessionExerciseDetails = ({
  exercises,
  details,
  onChange,
  t,
}: SessionExerciseDetailsProps) => (
  <>
    {exercises.map((exercise) => {
      const draft = details[exercise.id] ?? { loadKg: "", reps: "", rir: "" };
      const name = t(exercise.name_key, { ns: "plan" });
      return (
        <Card key={exercise.id}>
          <Stack gap="md">
            <Text variant="labelLg" accessibilityRole="header">
              {name}
            </Text>
            <TextField
              label={t("detailLoad")}
              accessibilityLabel={`${name}, ${t("detailLoad")}`}
              value={draft.loadKg}
              keyboardType="decimal-pad"
              onChangeText={(value) => onChange(exercise.id, { ...draft, loadKg: value })}
            />
            <TextField
              label={t("detailReps")}
              accessibilityLabel={`${name}, ${t("detailReps")}`}
              value={draft.reps}
              keyboardType="number-pad"
              onChangeText={(value) => onChange(exercise.id, { ...draft, reps: value })}
            />
            <TextField
              label={t("detailRir")}
              accessibilityLabel={`${name}, ${t("detailRir")}`}
              value={draft.rir}
              keyboardType="number-pad"
              onChangeText={(value) => onChange(exercise.id, { ...draft, rir: value })}
            />
          </Stack>
        </Card>
      );
    })}
  </>
);
