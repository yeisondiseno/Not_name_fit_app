// React
import { useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { NumberStepper } from "@/ui/NumberStepper";
import { Text } from "@/ui/Text";
import { TimeStepper } from "@/ui/TimeStepper";
import { Stack } from "@/ui/layout/Stack";

// Utils
import {
  bedtimeFor,
  clampTarget,
  DEFAULT_WAKE_TIME,
  MAX_TARGET_H,
  MIN_TARGET_H,
} from "@/domain/sleepSchedule";
import { persistSleepSchedule } from "@/setup/useSleepSetup";

type SleepScheduleFormProps = {
  initialWakeTime: string | null;
  initialTarget: number;
  onSaved: () => void;
};

/** Setup and edit share this form: fixed wake time + a 7–9 h target (D1). */
export const SleepScheduleForm = ({ initialWakeTime, initialTarget, onSaved }: SleepScheduleFormProps) => {
  const { t } = useTranslation("sleep");
  const [wakeTime, setWakeTime] = useState(initialWakeTime ?? DEFAULT_WAKE_TIME);
  const [target, setTarget] = useState(clampTarget(initialTarget));
  const [busy, setBusy] = useState(false);

  const save = async (): Promise<void> => {
    setBusy(true);
    try {
      await persistSleepSchedule({ wakeTime, targetSleepHours: target });
      onSaved();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack>
      <Text muted>{t("setup.intro")}</Text>
      <Text variant="labelLg">{t("setup.wakeTitle")}</Text>
      <TimeStepper
        label={t("log.wake")}
        value={wakeTime}
        onChange={setWakeTime}
        stepMinutes={15}
        decrementLabel={t("log.earlier")}
        incrementLabel={t("log.later")}
      />
      <Text variant="meta">{t("setup.wakeHelper")}</Text>
      <Text variant="labelLg">{t("setup.targetTitle")}</Text>
      <NumberStepper
        label={t("setup.targetTitle")}
        value={target}
        onChange={setTarget}
        min={MIN_TARGET_H}
        max={MAX_TARGET_H}
        step={0.5}
        decimals={1}
        unit="h"
        decrementLabel={t("log.less")}
        incrementLabel={t("log.more")}
        testID="sleep-setup-target"
      />
      <Text variant="meta">{t("setup.targetHelper")}</Text>
      <Text>{t("schedule.inBedBy", { target, time: bedtimeFor(wakeTime, target) })}</Text>
      <Button
        label={t("setup.continue")}
        onPress={() => void save()}
        loading={busy}
        fullWidth
        testID="sleep-setup-continue"
      />
    </Stack>
  );
};
