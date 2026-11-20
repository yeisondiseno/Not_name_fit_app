// React
import { useEffect, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Text } from "@/ui/Text";
import { TextField } from "@/ui/TextField";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";

// Utils
import { targetSleepHoursFromSchedule } from "@/setup/sleepSteps";
import { trackEvent } from "@/analytics/events";
import { persistSleepSetupWrite } from "@/setup/useSleepSetup";

export const SleepSetupBaselineScreen = () => {
  const { t } = useTranslation("sleep");
  useEffect(() => {
    trackEvent("setup_started", { block: "sleep" });
  }, []);
  const [bed, setBed] = useState("22:30");
  const [wake, setWake] = useState("06:30");
  const [quality, setQuality] = useState(3);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async (): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      const hours = targetSleepHoursFromSchedule(bed, wake);
      if (hours < 3 || hours > 14) {
        setError(t("setup.hoursError"));
        return;
      }
      await persistSleepSetupWrite({
        values: {
          usual_bedtime: bed,
          usual_wake_time: wake,
          sleep_quality_baseline: quality,
        },
        targetSleepHours: hours,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h2">{t("setup.title")}</Text>
        <Text muted>{t("setup.intro")}</Text>
        <TextField label={t("setup.bedtime")} value={bed} onChangeText={setBed} autoCapitalize="none" />
        <TextField label={t("setup.wake")} value={wake} onChangeText={setWake} autoCapitalize="none" />
        <Text variant="labelLg">{t("setup.quality")}</Text>
        {[1, 2, 3, 4, 5].map((n) => (
          <Button
            key={n}
            variant={quality === n ? "primary" : "secondary"}
            onPress={() => setQuality(n)}
            label={String(n)}
            testID={`sleep-setup-quality-${n}`}
          />
        ))}
        {error ? <Text variant="meta">{error}</Text> : null}
        <Button
          disabled={busy}
          onPress={() => void save()}
          label={t("setup.continue")}
          testID="sleep-setup-continue"
        />
      </Stack>
    </ScreenScroll>
  );
};