// React
import { useMemo, useState } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { Text } from "@/ui/Text";
import { TextField } from "@/ui/TextField";

const STEPS_PER_MINUTE = 100;

type WalkFormProps = {
  levelApplied: number;
  busy?: boolean;
  onSave: (payload: {
    inputMode: "minutes" | "steps";
    minutes?: number;
    steps?: number;
  }) => void;
  onSkip: () => void;
};

export const WalkForm = ({ levelApplied, busy, onSave, onSkip }: WalkFormProps) => {
  const { t } = useTranslation("today");
  const [mode, setMode] = useState<"minutes" | "steps">("minutes");
  const [value, setValue] = useState("");
  const styles = useMemo(() => StyleSheet.create({ row: { gap: 12 }, hint: { marginTop: 8 } }), []);

  const numeric = Number(value);
  const estimate =
    mode === "minutes" && Number.isFinite(numeric) && numeric > 0
      ? Math.round(numeric * STEPS_PER_MINUTE)
      : mode === "steps" && Number.isFinite(numeric) && numeric > 0
        ? Math.round(numeric / STEPS_PER_MINUTE)
        : null;

  const handleSave = (): void => {
    if (!Number.isFinite(numeric) || numeric <= 0) {
      return;
    }
    if (mode === "minutes") {
      const minutes = Math.round(numeric);
      if (minutes < 1 || minutes > 600) {
        return;
      }
      onSave({ inputMode: "minutes", minutes });
    } else {
      const steps = Math.round(numeric);
      if (steps < 1 || steps > 60_000) {
        return;
      }
      onSave({ inputMode: "steps", steps });
    }
  };

  return (
    <View style={styles.row}>
      <Text variant="body" accessibilityRole="text">
        {t("routine.walkLevelHint", { level: levelApplied })}
      </Text>
      <SegmentedControl
        testID="walk-form-mode"
        label={t("routine.logBy", { defaultValue: "Log by" })}
        value={mode}
        options={[
          { value: "minutes", label: t("routine.minutes") },
          { value: "steps", label: t("routine.steps") },
        ]}
        onChange={setMode}
      />
      <TextField
        label={mode === "minutes" ? t("routine.minutesLabel") : t("routine.stepsLabel")}
        keyboardType="number-pad"
        value={value}
        onChangeText={setValue}
        testID="walk-form-value"
      />
      {estimate !== null ? (
        <Text variant="meta" muted style={styles.hint}>
          {mode === "minutes"
            ? t("routine.estimateSteps", { count: estimate })
            : t("routine.estimateMinutes", { count: estimate })}
        </Text>
      ) : null}
      <Button
        label={t("routine.saveWalk")}
        testID="walk-form-save"
        onPress={handleSave}
        disabled={busy || !Number.isFinite(numeric) || numeric <= 0}
      />
      <Button
        label={t("routine.skipWalk")}
        testID="walk-form-skip"
        variant="secondary"
        onPress={onSkip}
        disabled={busy}
      />
    </View>
  );
};