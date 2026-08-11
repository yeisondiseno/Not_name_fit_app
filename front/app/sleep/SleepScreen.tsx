// React
import { useEffect, useMemo, useState } from "react";
// React Native
import { Alert } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";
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
import { computeRecommendedBedtime, parseTimeParts } from "@/domain/sleepSchedule";
import { DEFAULT_WAKE_TIME } from "@/domain/types";
import { isAlarmIntentAvailable, openDndSettingsIntent } from "@/notifications/alarms";
import { setSleepAlarm } from "@/notifications/setSleepAlarm";
import { computeAndPersistRecoveryIndex } from "@/recovery/useRecoveryIndex";
import { getActiveUser } from "@/repositories/userRepository";
import {
  copySleepFromDate,
  getSleepLog,
  getSleepLogsRange,
  upsertSleepLog,
} from "@/repositories/sleepRepository";
import { updateNotificationPrefs } from "@/api/profileApi";
import { useLocaleStore, useSessionStore } from "@/stores/appStores";

export const SleepScreen = () => {
  const { t, i18n } = useTranslation("sleep");
  const userId = useSessionStore((state) => state.userId);
  const localeOverride = useLocaleStore((state) => state.localeOverride);
  const locale = localeOverride ?? (i18n.language.startsWith("en") ? "en" : "es");
  const date = todayIsoDate();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [dndSheetOpen, setDndSheetOpen] = useState(false);
  const [hours, setHours] = useState("7.5");
  const [quality, setQuality] = useState(3);
  const [sawSunlight, setSawSunlight] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [alarmLoading, setAlarmLoading] = useState<"bedtime" | "wake" | null>(null);
  const [trendPoints, setTrendPoints] = useState<{ date: string; value: number }[]>([]);
  const [targetSleepHours, setTargetSleepHours] = useState(8);
  const [desiredWakeTime, setDesiredWakeTime] = useState(DEFAULT_WAKE_TIME);

  useEffect(() => {
    if (!userId) {
      return;
    }
    void (async () => {
      const user = await getActiveUser();
      setTargetSleepHours(user?.targetSleepHours ?? 8);
      setDesiredWakeTime(user?.desiredWakeTime ?? DEFAULT_WAKE_TIME);
      const existing = await getSleepLog(userId, date);
      if (existing) {
        setHours(String(existing.hours));
        setQuality(existing.quality);
        setSawSunlight(existing.sawSunlight);
      }
      const from = offsetIsoDate(date, -6);
      const logs = await getSleepLogsRange(userId, from, date);
      setTrendPoints(logs.map((log) => ({ date: log.date, value: log.hours * 10 })));
    })();
  }, [userId, date]);

  const recommendedBedtime = useMemo(
    () => computeRecommendedBedtime(desiredWakeTime, targetSleepHours),
    [desiredWakeTime, targetSleepHours],
  );

  const baselineHint = useMemo(
    () => t("baselineHint", { hours: targetSleepHours }),
    [t, targetSleepHours],
  );
  const bedtimeHint = useMemo(
    () => t("recommendedBedtimeHint", { time: recommendedBedtime }),
    [t, recommendedBedtime],
  );

  const saveSleep = async (): Promise<void> => {
    if (!userId) {
      return;
    }
    setLoading(true);
    const parsedHours = Number(hours);
    await upsertSleepLog(userId, date, parsedHours, quality, sawSunlight);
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
      setSawSunlight(copied.sawSunlight);
    }
  };

  const showAlarmResult = (kind: "bedtime" | "wake", time: string, result: Awaited<ReturnType<typeof setSleepAlarm>>): void => {
    switch (result.status) {
      case "clock_opened":
        return;
      case "reminder_scheduled":
        Alert.alert(t("alarmFallbackTitle"), t("alarmFallbackScheduled", { time }));
        return;
      case "expo_go_manual":
        Alert.alert(t("alarmExpoGoTitle"), t("alarmExpoGoBody", { time }));
        return;
      case "permission_denied":
        Alert.alert(t("alarmPermissionTitle"), t("alarmPermissionBody", { time }));
        return;
      case "failed":
        Alert.alert(
          kind === "bedtime" ? t("setBedtimeAlarm") : t("setWakeAlarm"),
          result.message,
        );
        return;
      default:
        return;
    }
  };

  const handleSetAlarm = async (kind: "bedtime" | "wake"): Promise<void> => {
    const time = kind === "bedtime" ? recommendedBedtime : desiredWakeTime;
    const { hour, minute } = parseTimeParts(time);
    const label = kind === "bedtime" ? t("setBedtimeAlarm") : t("setWakeAlarm");
    const fallbackBody =
      kind === "bedtime" ? t("alarmFallbackBedtimeBody") : t("alarmFallbackWakeBody");

    setAlarmLoading(kind);
    try {
      const result = await setSleepAlarm({
        kind,
        time,
        hour,
        minute,
        label,
        fallbackTitle: label,
        fallbackBody,
      });

      if (result.status === "reminder_scheduled") {
        try {
          await updateNotificationPrefs({
            [`${kind}_reminder_enabled`]: true,
            [`${kind}_reminder_time`]: time,
          } as Parameters<typeof updateNotificationPrefs>[0]);
        } catch {
          // Offline — local notification still scheduled when available
        }
      }

      showAlarmResult(kind, time, result);
    } finally {
      setAlarmLoading(null);
    }
  };

  const showDndButton = isAlarmIntentAvailable();

  return (
    <>
      <ScreenScroll>
        <Stack>
          <Text muted>{baselineHint}</Text>
          <Text muted>{bedtimeHint}</Text>
          <Button label={t("logToday")} testID="sleep-log-today" onPress={() => setSheetOpen(true)} fullWidth />
          <Button
            label={t("sameAsYesterday", { ns: "common" })}
            variant="secondary"
            onPress={() => void handleSameAsYesterday()}
            fullWidth
          />
          <Button
            label={t("setBedtimeAlarm")}
            variant="secondary"
            loading={alarmLoading === "bedtime"}
            disabled={alarmLoading !== null}
            onPress={() => void handleSetAlarm("bedtime")}
            fullWidth
          />
          <Button
            label={t("setWakeAlarm")}
            variant="secondary"
            loading={alarmLoading === "wake"}
            disabled={alarmLoading !== null}
            onPress={() => void handleSetAlarm("wake")}
            fullWidth
          />
          {showDndButton ? (
            <Button
              label={t("openDndSettings")}
              variant="ghost"
              onPress={() => setDndSheetOpen(true)}
              fullWidth
            />
          ) : null}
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
          sawSunlight={sawSunlight}
          onHoursChange={setHours}
          onQualityChange={setQuality}
          onSawSunlightChange={setSawSunlight}
          onSubmit={() => void saveSleep()}
          loading={loading}
        />
      </Sheet>
      <Sheet title={t("dndSheetTitle")} visible={dndSheetOpen} onClose={() => setDndSheetOpen(false)}>
        <Stack>
          <Text muted>{t("dndSheetBody")}</Text>
          <Button
            label={t("openDndSettings")}
            onPress={() => void openDndSettingsIntent()}
            fullWidth
          />
        </Stack>
      </Sheet>
    </>
  );
};
