// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { Slider } from "@/ui/Slider";
import { TextField } from "@/ui/TextField";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { WorkoutType } from "@/domain/types";

type WorkoutLogFormProps = {
  type: WorkoutType;
  duration: string;
  durationError?: string | null;
  rpe: number | null;
  onTypeChange: (value: WorkoutType) => void;
  onDurationChange: (value: string) => void;
  onRpeChange: (value: number) => void;
  onSubmit: () => void;
  loading?: boolean;
};

export const WorkoutLogForm = ({
  type,
  duration,
  durationError,
  rpe,
  onTypeChange,
  onDurationChange,
  onRpeChange,
  onSubmit,
  loading,
}: WorkoutLogFormProps) => {
  const { t } = useTranslation("exercise");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const typeOptions = [
    { value: "strength" as const, label: t("typeStrength") },
    { value: "cardio" as const, label: t("typeCardio") },
    { value: "mixed" as const, label: t("typeMixed") },
    { value: "other" as const, label: t("typeOther") },
  ];

  return (
    <View style={styles.wrap}>
      <SegmentedControl
        label={t("typeLabel")}
        options={typeOptions}
        value={type}
        onChange={onTypeChange}
      />
      <TextField
        label={t("durationLabel")}
        value={duration}
        onChangeText={onDurationChange}
        keyboardType="number-pad"
        error={durationError ?? undefined}
      />
      <Slider
        label={t("rpeLabel")}
        min={1}
        max={10}
        value={rpe}
        minLabel={t("rpeMin")}
        maxLabel={t("rpeMax")}
        onChange={onRpeChange}
        testID="workout-rpe"
      />
      <Button
        label={t("logToday")}
        onPress={onSubmit}
        loading={loading}
        disabled={rpe === null}
        keepAccessible
        accessibilityHint={rpe === null ? t("logHint") : undefined}
        fullWidth
      />
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrap: { gap: theme.spacing.xl },
  });
