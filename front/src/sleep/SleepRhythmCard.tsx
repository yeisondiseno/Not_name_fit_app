// React
import { useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Text } from "@/ui/Text";
import { Stack } from "@/ui/layout/Stack";

// Utils
import { cycleOptions, MIN_NIGHTS_FOR_SUMMARY, summarizeWeek } from "@/domain/sleepSchedule";

// Types
import type { SleepLog } from "@/domain/types";

type SleepRhythmCardProps = {
  /** Last 7 nights, oldest first. */
  logs: SleepLog[];
  target: number;
  wakeTime: string | null;
  locale: string;
};

const dayLabel = (isoDate: string, locale: string): string =>
  new Date(`${isoDate}T12:00:00`).toLocaleDateString(locale, { weekday: "short", day: "numeric" });

/**
 * "Ritmo de sueño" (D5): duration, timing and regularity from the user's own log.
 * Never stages, scores or efficiency: the phone cannot measure them (investigation/08 §10).
 */
export const SleepRhythmCard = ({ logs, target, wakeTime, locale }: SleepRhythmCardProps) => {
  const { t } = useTranslation("sleep");
  const [showCycles, setShowCycles] = useState(false);
  const week = summarizeWeek(logs, target, wakeTime);
  const enough = week.nights >= MIN_NIGHTS_FOR_SUMMARY;

  return (
    <Card>
      <Stack>
        <Text variant="h3">{t("cycles.title")}</Text>
        <Text variant="meta">{t("cycles.subtitle")}</Text>
        {week.nights === 0 ? <Text muted>{t("cycles.empty")}</Text> : null}
        {week.nights > 0 && !enough ? <Text muted>{t("cycles.needNights", { n: week.nights })}</Text> : null}
        {enough ? (
          <>
            <Text>{t("cycles.average", { avg: week.averageHours, target })}</Text>
            <Text>
              {week.nightsBelow === 0
                ? t("cycles.onTarget")
                : t("cycles.hoursBelow", { n: week.nightsBelow, m: week.nights, h: week.hoursBelow })}
            </Text>
            {wakeTime && week.withWakeTime > 0 ? (
              <Text>{t("cycles.regularity", { k: week.onSchedule, n: week.withWakeTime })}</Text>
            ) : null}
          </>
        ) : null}
        {logs.map((log) => (
          <Text key={log.id} variant="meta">
            {log.bedTime && log.wakeTime
              ? t("cycles.night", {
                  day: dayLabel(log.date, locale),
                  bed: log.bedTime,
                  wake: log.wakeTime,
                  hours: log.hours,
                  quality: log.quality,
                })
              : t("cycles.nightNoTimes", { day: dayLabel(log.date, locale), hours: log.hours, quality: log.quality })}
          </Text>
        ))}
        {wakeTime ? (
          <Button
            label={showCycles ? t("cycles.estimateHide") : t("cycles.estimateShow")}
            variant="ghost"
            onPress={() => setShowCycles((value) => !value)}
          />
        ) : null}
        {showCycles && wakeTime ? (
          <>
            {cycleOptions(wakeTime, target).map((option) => (
              <Text key={option.cycles}>
                {t("cycles.estimateOption", { time: option.bedtime, cycles: option.cycles, hours: option.hours })}
              </Text>
            ))}
            <Text variant="meta">{t("cycles.estimateNote")}</Text>
          </>
        ) : null}
      </Stack>
    </Card>
  );
};
