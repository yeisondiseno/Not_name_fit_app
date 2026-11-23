// Libraries
import { useTranslation } from "react-i18next";

// Components
import { RecoveryIndexCard } from "@/ui/RecoveryIndexCard";
import { Sheet } from "@/ui/Sheet";
import { Text } from "@/ui/Text";
import { Stack } from "@/ui/layout/Stack";

// Hooks
import { useRecoveryIndex } from "@/recovery/useRecoveryIndex";

// Utils
import { summarizeWeek, wearPattern } from "@/domain/sleepSchedule";

// Types
import type { SleepLog } from "@/domain/types";
import type { FactorName } from "@/recovery/types";

// Constants
const FACTORS: FactorName[] = ["sleep", "load", "checkin", "nutrition"];
/** Below this |contribution| a factor reads as neutral (matches explainScore's 2-point floor). */
const NEUTRAL_BAND = 0.02;

type SleepWearSheetProps = {
  visible: boolean;
  onClose: () => void;
  userId: string;
  date: string;
  locale: string;
  /** Last 7 nights, oldest first; the last item may be last night. */
  logs: SleepLog[];
  target: number;
  wakeTime: string | null;
};

/**
 * "Desgaste físico": explains the engine's index. Never recomputes or overrides it;
 * sleep context is display-only (sleep-coaching.md §4).
 */
export const SleepWearSheet = ({ visible, onClose, userId, date, locale, logs, target, wakeTime }: SleepWearSheetProps) => {
  const { t } = useTranslation("sleep");
  const { data, loading } = useRecoveryIndex(visible ? userId : null, date, locale);
  const week = summarizeWeek(logs, target, wakeTime);
  const lastNight = logs.at(-1)?.date === date ? (logs.at(-1) ?? null) : null;
  const previous = lastNight ? logs.at(-2) : logs.at(-1);
  const pattern = wearPattern({
    lastNightHours: lastNight?.hours ?? null,
    previousNightShort: previous !== undefined && previous.hours < target,
    week,
    targetH: target,
    band: data?.band ?? null,
    loadContribution: data?.factors.load,
  });

  const direction = (name: FactorName): string => {
    const value = data?.factors[name];
    if (value === undefined) {
      return t("wear.missing");
    }
    if (value >= NEUTRAL_BAND) {
      return t("wear.adds");
    }
    return value <= -NEUTRAL_BAND ? t("wear.subtracts") : t("wear.neutral");
  };

  return (
    <Sheet title={t("wear.title")} visible={visible} onClose={onClose}>
      <Stack>
        <Text muted>{t("wear.subtitle")}</Text>
        <RecoveryIndexCard score={data} loading={loading} />
        <Text variant="labelLg">{t("wear.factorsTitle")}</Text>
        {FACTORS.map((name) => (
          <Text key={name}>{`${t(`wear.factor.${name}`)}: ${direction(name)}`}</Text>
        ))}
        <Text variant="labelLg">{t("wear.contextTitle")}</Text>
        {week.nights >= 3 ? (
          <Text>
            {week.nightsBelow === 0
              ? t("cycles.onTarget")
              : t("cycles.hoursBelow", { n: week.nightsBelow, m: week.nights, h: week.hoursBelow })}
          </Text>
        ) : (
          <Text muted>{t("cycles.needNights", { n: week.nights })}</Text>
        )}
        <Text variant="meta">{t("wear.contextOnly")}</Text>
        {pattern ? <Text>{t(`wear.coach.${pattern}`)}</Text> : null}
      </Stack>
    </Sheet>
  );
};
