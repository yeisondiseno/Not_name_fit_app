// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Slider } from "@/ui/Slider";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type CheckinValues = {
  energy: number;
  mood: number;
  soreness: number;
};

type CheckinScalesProps = {
  values: CheckinValues;
  onChange: (values: CheckinValues) => void;
  onSubmit: () => void;
  loading?: boolean;
};

export const CheckinScales = ({ values, onChange, onSubmit, loading }: CheckinScalesProps) => {
  const { t } = useTranslation("checkin");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View style={styles.wrap}>
      <Slider
        label={t("energy")}
        min={1}
        max={5}
        value={values.energy}
        onChange={(energy) => onChange({ ...values, energy })}
      />
      <Slider
        label={t("mood")}
        min={1}
        max={5}
        value={values.mood}
        onChange={(mood) => onChange({ ...values, mood })}
      />
      <Slider
        label={t("soreness")}
        min={1}
        max={5}
        value={values.soreness}
        onChange={(soreness) => onChange({ ...values, soreness })}
      />
      <Button label={t("submit")} testID="checkin-submit" onPress={onSubmit} loading={loading} fullWidth />
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrap: { gap: theme.spacing.lg },
  });
