// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Slider } from "@/ui/Slider";
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

export type CheckinValues = {
  energy: number | null;
  mood: number | null;
  soreness: number | null;
};

type CheckinScalesProps = {
  values: CheckinValues;
  onChange: (values: CheckinValues) => void;
  onSubmit: () => void;
  loading?: boolean;
  /** When false, Save stays in the AT tree with submitHint (pain + scales gate). */
  canSubmit?: boolean;
  submitHint?: string;
};

export const CheckinScales = ({
  values,
  onChange,
  onSubmit,
  loading,
  canSubmit,
  submitHint,
}: CheckinScalesProps) => {
  const { t } = useTranslation("checkin");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const answered = Object.values(values).filter((value) => value !== null).length;
  const scalesComplete = answered === 3;
  const ready = canSubmit ?? scalesComplete;

  return (
    <View style={styles.wrap}>
      <Slider
        label={t("energy")}
        testID="checkin-energy"
        min={1}
        max={5}
        value={values.energy}
        minLabel={t("energyMin")}
        maxLabel={t("energyMax")}
        onChange={(energy) => onChange({ ...values, energy })}
      />
      <Slider
        label={t("mood")}
        testID="checkin-mood"
        min={1}
        max={5}
        value={values.mood}
        minLabel={t("moodMin")}
        maxLabel={t("moodMax")}
        onChange={(mood) => onChange({ ...values, mood })}
      />
      <Slider
        label={t("soreness")}
        testID="checkin-soreness"
        min={1}
        max={5}
        value={values.soreness}
        minLabel={t("sorenessMin")}
        maxLabel={t("sorenessMax")}
        onChange={(soreness) => onChange({ ...values, soreness })}
      />
      <View style={styles.footer}>
        {!scalesComplete ? (
          <Text variant="meta" muted accessibilityLiveRegion="polite">
            {t("progress", { count: answered })}
          </Text>
        ) : null}
        <Button
          label={t("submit")}
          testID="checkin-submit"
          onPress={onSubmit}
          loading={loading}
          disabled={!ready}
          keepAccessible={Boolean(submitHint)}
          accessibilityHint={!ready ? submitHint : undefined}
          fullWidth
        />
      </View>
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrap: { gap: theme.spacing["2xl"] },
    footer: { gap: theme.spacing.sm },
  });
