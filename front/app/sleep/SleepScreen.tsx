// React
import { useEffect, useMemo, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Sheet } from "@/ui/Sheet";
import { SleepLogForm } from "@/ui/SleepLogForm";
import { Text } from "@/ui/Text";
import { TrendMini } from "@/ui/TrendMini";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";

// Utils
import { offsetIsoDate, todayIsoDate } from "@/db/database";
import { computeAndPersistRecoveryIndex } from "@/recovery/useRecoveryIndex";
import { getActiveUser } from "@/repositories/userRepository";
import {
  copySleepFromDate,
  getSleepLog,
  getSleepLogsRange,
  upsertSleepLog,
} from "@/repositories/sleepRepository";
import { useLocaleStore, useSessionStore } from "@/stores/appStores";

export const SleepScreen = () => {
  const { t, i18n } = useTranslation("sleep");
  const userId = useSessionStore((state) => state.userId);
  const localeOverride = useLocaleStore((state) => state.localeOverride);
  const locale = localeOverride ?? (i18n.language.startsWith("en") ? "en" : "es");
  const date = todayIsoDate();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [hours, setHours] = useState("7.5");
  const [quality, setQuality] = useState(3);
  const [loading, setLoading] = useState(false);
  const [trendPoints, setTrendPoints] = useState<{ date: string; value: number }[]>([]);
  const [baseline, setBaseline] = useState(8);

  useEffect(() => {
    if (!userId) {
      return;
    }
    void (async () => {
      const user = await getActiveUser();
      setBaseline(user?.targetSleepHours ?? 8);
      const existing = await getSleepLog(userId, date);
      if (existing) {
        setHours(String(existing.hours));
        setQuality(existing.quality);
      }
      const from = offsetIsoDate(date, -6);
      const logs = await getSleepLogsRange(userId, from, date);
      setTrendPoints(logs.map((log) => ({ date: log.date, value: log.hours * 10 })));
    })();
  }, [userId, date]);

  const baselineHint = useMemo(() => t("baselineHint", { hours: baseline }), [t, baseline]);

  const saveSleep = async (): Promise<void> => {
    if (!userId) {
      return;
    }
    setLoading(true);
    const parsedHours = Number(hours);
    await upsertSleepLog(userId, date, parsedHours, quality);
    await computeAndPersistRecoveryIndex(userId, date, locale);
    const from = offsetIsoDate(date, -6);
    const logs = await getSleepLogsRange(userId, from, date);
    setTrendPoints(logs.map((log) => ({ date: log.date, value: log.hours * 10 })));
    setLoading(false);
    setSheetOpen(false);
  };

  const handleSameAsYesterday = async (): Promise<void> => {
    if (!userId) {
      return;
    }
    const copied = await copySleepFromDate(userId, offsetIsoDate(date, -1), date);
    if (copied) {
      await computeAndPersistRecoveryIndex(userId, date, locale);
      setHours(String(copied.hours));
      setQuality(copied.quality);
    }
  };

  return (
    <>
      <ScreenScroll>
        <Stack>
          <Text muted>{baselineHint}</Text>
          <Button label={t("logToday")} testID="sleep-log-today" onPress={() => setSheetOpen(true)} fullWidth />
          <Button
            label={t("sameAsYesterday", { ns: "common" })}
            variant="secondary"
            onPress={() => void handleSameAsYesterday()}
            fullWidth
          />
          <Card>
            <TrendMini
              title={t("trendTitle")}
              points={trendPoints}
              emptyMessage={t("emptyTrend")}
              maxValue={100}
            />
          </Card>
        </Stack>
      </ScreenScroll>
      <Sheet title={t("logToday")} visible={sheetOpen} onClose={() => setSheetOpen(false)}>
        <SleepLogForm
          hours={hours}
          quality={quality}
          onHoursChange={setHours}
          onQualityChange={setQuality}
          onSubmit={() => void saveSleep()}
          loading={loading}
        />
      </Sheet>
    </>
  );
};
