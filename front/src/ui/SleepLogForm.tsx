// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { NumberStepper } from "@/ui/NumberStepper";
import { Slider } from "@/ui/Slider";
import { Text } from "@/ui/Text";
import { TimeStepper } from "@/ui/TimeStepper";

// Utils
import { hoursInBed } from "@/domain/sleepSchedule";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Constants
const MIN_PLAUSIBLE_H = 3;
const MAX_PLAUSIBLE_H = 12;

type SleepLogFormProps = {
  bedTime: string;
  wakeTime: string;
  hours: number;
  quality: number | null;
  /** Shown while the values still come from the schedule, not from the user. */
  prefilled?: boolean;
  onBedTimeChange: (value: string) => void;
  onWakeTimeChange: (value: string) => void;
  onHoursChange: (value: number) => void;
  onQualityChange: (value: number) => void;
  onSubmit: () => void;
  loading?: boolean;
};

export const SleepLogForm = ({
  bedTime,
  wakeTime,
  hours,
  quality,
  prefilled = false,
  onBedTimeChange,
  onWakeTimeChange,
  onHoursChange,
  onQualityChange,
  onSubmit,
  loading,
}: SleepLogFormProps) => {
  const { t } = useTranslation(["sleep", "common"]);
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const inBed = hoursInBed(bedTime, wakeTime);
  const implausible = hours < MIN_PLAUSIBLE_H || hours > MAX_PLAUSIBLE_H;

  return (
    <View style={styles.wrap}>
      {prefilled ? <Text muted>{t("log.prefilledHint")}</Text> : null}
      <TimeStepper
        label={t("log.bedtime")}
        value={bedTime}
        onChange={onBedTimeChange}
        stepMinutes={15}
        decrementLabel={t("log.earlier")}
        incrementLabel={t("log.later")}
      />
      <TimeStepper
        label={t("log.wake")}
        value={wakeTime}
        onChange={onWakeTimeChange}
        stepMinutes={15}
        decrementLabel={t("log.earlier")}
        incrementLabel={t("log.later")}
      />
      <Text variant="meta">{t("log.inBed", { hours: inBed.toFixed(2).replace(/\.?0+$/, "") })}</Text>
      <NumberStepper
        label={t("log.hoursSlept")}
        value={hours}
        onChange={onHoursChange}
        min={0}
        max={14}
        step={0.25}
        decimals={2}
        unit="h"
        decrementLabel={t("log.less")}
        incrementLabel={t("log.more")}
        testID="sleep-hours"
      />
      {implausible ? (
        <Text variant="meta" accessibilityLiveRegion="polite">
          {t("log.hoursConfirm")}
        </Text>
      ) : null}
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
