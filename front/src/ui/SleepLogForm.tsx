// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Slider } from "@/ui/Slider";
import { TextField } from "@/ui/TextField";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type SleepLogFormProps = {
  hours: string;
  quality: number | null;
  hoursError?: string | null;
  onHoursChange: (value: string) => void;
  onQualityChange: (value: number) => void;
  onSubmit: () => void;
  loading?: boolean;
};

export const SleepLogForm = ({
  hours,
  quality,
  hoursError,
  onHoursChange,
  onQualityChange,
  onSubmit,
  loading,
}: SleepLogFormProps) => {
  const { t } = useTranslation(["sleep", "common"]);
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View style={styles.wrap}>
      <TextField
        label={t("hoursLabel")}
        value={hours}
        onChangeText={onHoursChange}
        keyboardType="decimal-pad"
        error={hoursError ?? undefined}
        testID="sleep-hours"
      />
      <Slider
        label={t("qualityLabel")}
        min={1}
        max={5}
        value={quality}
        minLabel={t("qualityMin")}
        maxLabel={t("qualityMax")}
        onChange={onQualityChange}
        testID="sleep-quality"
      />
      <Button
        label={t("common:save")}
        testID="sleep-save"
        onPress={onSubmit}
        loading={loading}
        disabled={quality === null}
        fullWidth
      />
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrap: { gap: theme.spacing.xl },
  });
