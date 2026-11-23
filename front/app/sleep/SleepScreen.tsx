// React
import { useCallback, useEffect, useState } from "react";
// Libraries
import { useNavigation, useRoute, type NavigationProp, type RouteProp } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Sheet } from "@/ui/Sheet";
import { SleepLogForm } from "@/ui/SleepLogForm";
import { Text } from "@/ui/Text";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";
import { SleepRhythmCard } from "@/sleep/SleepRhythmCard";
import { SleepScheduleCard } from "@/sleep/SleepScheduleCard";
import { SleepScheduleForm } from "@/sleep/SleepScheduleForm";
import { SleepWearSheet } from "@/sleep/SleepWearSheet";

// Hooks
import { useLogAction } from "@/hooks/useLogAction";
import { useFlag } from "@/flags/useFlag";

// Utils
import { offsetIsoDate, todayIsoDate } from "@/db/database";
import { bedtimeFor, prefillHoursAsleep } from "@/domain/sleepSchedule";
import { DEFAULT_SLEEP_HOURS, type SleepLog } from "@/domain/types";
import { getActiveUser } from "@/repositories/userRepository";
import { copySleepFromDate, getSleepLog, getSleepLogsRange, upsertSleepLog } from "@/repositories/sleepRepository";
import { getSleepSchedulePrefs, type SleepSchedulePrefs } from "@/repositories/sleepScheduleRepository";
import { SLEEP_STEP_DONE } from "@/setup/sleepSteps";
import { useSessionStore } from "@/stores/appStores";
import { useFeedbackStore } from "@/stores/feedbackStore";

// Types
import type { MainTabParamList } from "@/navigation/types";

// Constants
const NO_SCHEDULE = { bed: "23:00", wake: "06:00" };
const EMPTY_PREFS: SleepSchedulePrefs = { wakeTime: null, windDownLeadMin: null, wakeAlarmSavedAt: null };

// Types (module-local)
type SheetKind = "log" | "schedule" | "wear" | "problems";

const SleepScreenMain = () => {
  const { t, i18n } = useTranslation(["sleep", "common"]);
  const navigation = useNavigation<NavigationProp<MainTabParamList>>();
  const route = useRoute<RouteProp<MainTabParamList, "Sleep">>();
  const { run, loading, userId } = useLogAction();
  const showSnackbar = useFeedbackStore((state) => state.showSnackbar);
  const date = todayIsoDate();
  const [sheet, setSheet] = useState<SheetKind | null>(null);
  const [target, setTarget] = useState(DEFAULT_SLEEP_HOURS);
  const [prefs, setPrefs] = useState<SleepSchedulePrefs>(EMPTY_PREFS);
  const [logs, setLogs] = useState<SleepLog[]>([]);
  const [bed, setBed] = useState(NO_SCHEDULE.bed);
  const [wake, setWake] = useState(NO_SCHEDULE.wake);
  const [hours, setHours] = useState(prefillHoursAsleep(NO_SCHEDULE.bed, NO_SCHEDULE.wake));
  const [quality, setQuality] = useState<number | null>(null);
  const [prefilled, setPrefilled] = useState(true);
  const todayLog = logs.at(-1)?.date === date ? (logs.at(-1) ?? null) : null;

  const load = useCallback(async (uid: string): Promise<void> => {
    const user = await getActiveUser();
    setTarget(user?.targetSleepHours ?? DEFAULT_SLEEP_HOURS);
    setPrefs(await getSleepSchedulePrefs(uid));
    setLogs(await getSleepLogsRange(uid, offsetIsoDate(date, -6), date));
  }, [date]);

  // External system: local SQLite reads for the schedule and the last 7 nights.
  useEffect(() => {
    if (userId) {
      void load(userId).catch(() => undefined);
    }
  }, [userId, load]);

  const openLog = useCallback((): void => {
    const plannedBed = prefs.wakeTime ? bedtimeFor(prefs.wakeTime, target) : NO_SCHEDULE.bed;
    const nextBed = todayLog?.bedTime ?? plannedBed;
    const nextWake = todayLog?.wakeTime ?? prefs.wakeTime ?? NO_SCHEDULE.wake;
    setBed(nextBed);
    setWake(nextWake);
    setHours(todayLog?.hours ?? prefillHoursAsleep(nextBed, nextWake));
    setQuality(todayLog?.quality ?? null);
    setPrefilled(todayLog === null);
    setSheet("log");
  }, [prefs.wakeTime, target, todayLog]);

  useEffect(() => {
    if (route.params?.openLog) {
      openLog();
    }
    // Only the navigation param opens the sheet; later state changes must not reopen it.
  }, [route.params?.openLog]);

  const afterSave = async (uid: string): Promise<void> => {
    await load(uid).catch(() => undefined);
    setSheet(null);
    if (route.params?.openCheckInAfterSleep) {
      navigation.navigate("Today", { screen: "CheckIn" });
    }
  };

  const changeTimes = (nextBed: string, nextWake: string): void => {
    setBed(nextBed);
    setWake(nextWake);
    setHours(prefillHoursAsleep(nextBed, nextWake));
  };

  const saveSleep = async (): Promise<void> => {
    if (!userId || quality === null) {
      return;
    }
    const saved = await run(async () => {
      await upsertSleepLog(userId, date, { hours, quality, bedTime: bed, wakeTime: wake });
    });
    if (saved) {
      await afterSave(userId);
    }
  };

  const sameAsYesterday = async (): Promise<void> => {
    if (!userId) {
      return;
    }
    const yesterday = offsetIsoDate(date, -1);
    const source = await getSleepLog(userId, yesterday).catch(() => null);
    if (!source) {
      showSnackbar({ tone: "info", message: t("nothingYesterday") });
      return;
    }
    const saved = await run(() => copySleepFromDate(userId, yesterday, date).then(() => undefined), {
      successMessage: t("copiedFromYesterday"),
    });
    if (saved) {
      await afterSave(userId);
    }
  };

  const scheduleSaved = (): void => {
    setSheet(null);
    showSnackbar({ tone: "success", message: t("setup.saved") });
    if (userId) {
      void load(userId).catch(() => undefined);
    }
  };

  return (
    <>
      <ScreenScroll>
        <Stack>
          {todayLog ? (
            <Text variant="labelLg">
              {todayLog.bedTime && todayLog.wakeTime
                ? t("lastNight", { hours: todayLog.hours, bed: todayLog.bedTime, wake: todayLog.wakeTime, quality: todayLog.quality })
                : t("lastNightNoTimes", { hours: todayLog.hours, quality: todayLog.quality })}
            </Text>
          ) : null}
          <Button
            label={todayLog ? t("log.edit") : t("logToday")}
            variant={todayLog ? "secondary" : "primary"}
            testID="sleep-log-today"
            onPress={openLog}
            fullWidth
          />
          {todayLog ? null : (
            <Button label={t("common:sameAsYesterday")} variant="ghost" onPress={() => void sameAsYesterday()} fullWidth />
          )}
          {prefs.wakeTime && userId ? (
            <SleepScheduleCard
              userId={userId}
              wakeTime={prefs.wakeTime}
              target={target}
              prefs={prefs}
              onPrefsChange={setPrefs}
              onEdit={() => setSheet("schedule")}
            />
          ) : (
            <Card>
              <Stack>
                <Text>{t("schedule.setupCta")}</Text>
                <Button label={t("schedule.setupButton")} onPress={() => setSheet("schedule")} testID="sleep-schedule-setup" />
              </Stack>
            </Card>
          )}
          <SleepRhythmCard logs={logs} target={target} wakeTime={prefs.wakeTime} locale={i18n.language} />
          <Button label={t("wear.open")} variant="secondary" onPress={() => setSheet("wear")} fullWidth testID="sleep-wear-open" />
          <Button label={t("problems.link")} variant="ghost" onPress={() => setSheet("problems")} fullWidth />
        </Stack>
      </ScreenScroll>
      <Sheet title={t("logToday")} visible={sheet === "log"} onClose={() => setSheet(null)}>
        <SleepLogForm
          bedTime={bed}
          wakeTime={wake}
          hours={hours}
          quality={quality}
          prefilled={prefilled}
          onBedTimeChange={(value) => changeTimes(value, wake)}
          onWakeTimeChange={(value) => changeTimes(bed, value)}
          onHoursChange={setHours}
          onQualityChange={setQuality}
          onSubmit={() => void saveSleep()}
          loading={loading}
        />
      </Sheet>
      <Sheet title={t("setup.title")} visible={sheet === "schedule"} onClose={() => setSheet(null)}>
        <SleepScheduleForm initialWakeTime={prefs.wakeTime} initialTarget={target} onSaved={scheduleSaved} />
      </Sheet>
      {userId ? (
        <SleepWearSheet
          visible={sheet === "wear"}
          onClose={() => setSheet(null)}
          userId={userId}
          date={date}
          locale={i18n.language}
          logs={logs}
          target={target}
          wakeTime={prefs.wakeTime}
        />
      ) : null}
      <Sheet title={t("problems.title")} visible={sheet === "problems"} onClose={() => setSheet(null)}>
        <Stack>
          <Text>{t("problems.insomnia")}</Text>
          <Text>{t("problems.apnea")}</Text>
          <Text>{t("problems.mood")}</Text>
          <Text variant="meta">{t("problems.notDiagnosis")}</Text>
        </Stack>
      </Sheet>
    </>
  );
};

const SleepSetupScreen = () => {
  const { t } = useTranslation("sleep");
  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h2">{t("setup.title")}</Text>
        <SleepScheduleForm initialWakeTime={null} initialTarget={DEFAULT_SLEEP_HOURS} onSaved={() => undefined} />
      </Stack>
    </ScreenScroll>
  );
};

export const SleepScreen = () => {
  const v3Sleep = useFlag("v3_sleep_setup");
  const onboardingComplete = useSessionStore((s) => s.onboardingComplete);
  const sleepSetupStep = useSessionStore((s) => s.sleepSetupStep ?? 0);
  const needsSetup = v3Sleep && onboardingComplete && sleepSetupStep < SLEEP_STEP_DONE;
  return needsSetup ? <SleepSetupScreen /> : <SleepScreenMain />;
};
