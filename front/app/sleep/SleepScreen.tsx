// React
import { useCallback, useEffect, useMemo, useState } from "react";
// Libraries
import { useNavigation, useRoute, type NavigationProp, type RouteProp } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Sheet } from "@/ui/Sheet";
import { SleepLogForm } from "@/ui/SleepLogForm";
import { Text } from "@/ui/Text";
import { TrendMini, type TrendPoint } from "@/ui/TrendMini";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";

// Hooks
import { useLogAction } from "@/hooks/useLogAction";

// Utils
import { offsetIsoDate, todayIsoDate } from "@/db/database";
import { getActiveUser } from "@/repositories/userRepository";
import {
  copySleepFromDate,
  getSleepLog,
  getSleepLogsRange,
  upsertSleepLog,
} from "@/repositories/sleepRepository";
import { useFeedbackStore } from "@/stores/feedbackStore";

// Types
import type { MainTabParamList } from "@/navigation/types";

// Constants
const MAX_HOURS = 24;

const parseHours = (raw: string): number | null => {
  const value = Number(raw.replace(",", "."));
  return Number.isFinite(value) && value >= 0 && value <= MAX_HOURS ? value : null;
};

import { SleepSetupBaselineScreen } from "@/app/sleep/SleepSetupBaselineScreen";
import { SLEEP_STEP_DONE } from "@/setup/sleepSteps";
import { useFlag } from "@/flags/useFlag";
import { useSessionStore } from "@/stores/appStores";

const SleepScreenMain = () => {
  const { t } = useTranslation(["sleep", "common"]);
  const navigation = useNavigation<NavigationProp<MainTabParamList>>();
  const route = useRoute<RouteProp<MainTabParamList, "Sleep">>();
  const { run, loading, userId } = useLogAction();
  const showSnackbar = useFeedbackStore((state) => state.showSnackbar);
  const date = todayIsoDate();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [hours, setHours] = useState("7.5");
  const [quality, setQuality] = useState<number | null>(null);
  const [hoursError, setHoursError] = useState<string | null>(null);
  const [trendPoints, setTrendPoints] = useState<TrendPoint[]>([]);
  const [baseline, setBaseline] = useState(8);

  const loadTrend = useCallback(
    async (uid: string): Promise<void> => {
      const logs = await getSleepLogsRange(uid, offsetIsoDate(date, -6), date);
      setTrendPoints(
        logs.map((log) => ({ date: log.date, value: log.hours * 10, label: `${log.hours} h` })),
      );
    },
    [date],
  );

  // External system: local SQLite reads for today's log, baseline, and trend.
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
      await loadTrend(userId);
    })().catch(() => undefined);
  }, [userId, date, loadTrend]);

  useEffect(() => {
    if (route.params?.openLog) {
      setSheetOpen(true);
    }
  }, [route.params?.openLog]);

  const openCheckInAfterSave = useCallback((): void => {
    if (!route.params?.openCheckInAfterSleep) {
      return;
    }
    navigation.navigate("Today", { screen: "CheckIn" });
  }, [navigation, route.params?.openCheckInAfterSleep]);

  const baselineHint = useMemo(() => t("baselineHint", { hours: baseline }), [t, baseline]);

  const saveSleep = async (): Promise<void> => {
    const parsedHours = parseHours(hours);
    if (parsedHours === null) {
      setHoursError(t("hoursError"));
      return;
    }
    if (!userId || quality === null) {
      return;
    }
    setHoursError(null);
    const saved = await run(async () => {
      await upsertSleepLog(userId, date, parsedHours, quality);
    });
    if (saved) {
      await loadTrend(userId).catch(() => undefined);
      setSheetOpen(false);
      openCheckInAfterSave();
    }
  };

  const handleSameAsYesterday = async (): Promise<void> => {
    if (!userId) {
      return;
    }
    const yesterday = offsetIsoDate(date, -1);
    const source = await getSleepLog(userId, yesterday).catch(() => null);
    if (!source) {
      showSnackbar({ tone: "info", message: t("nothingYesterday") });
      return;
    }
    const saved = await run(
      async () => {
        await copySleepFromDate(userId, yesterday, date);
      },
      { successMessage: t("copiedFromYesterday") },
    );
    if (saved) {
      setHours(String(source.hours));
      setQuality(source.quality);
      await loadTrend(userId).catch(() => undefined);
      openCheckInAfterSave();
    }
  };

  return (
    <>
      <ScreenScroll>
        <Stack>
          <Text muted>{baselineHint}</Text>
          <Button label={t("logToday")} testID="sleep-log-today" onPress={() => setSheetOpen(true)} fullWidth />
          <Button
            label={t("common:sameAsYesterday")}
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
          hoursError={hoursError}
          onHoursChange={(value) => {
            setHours(value);
            setHoursError(null);
          }}
          onQualityChange={setQuality}
          onSubmit={() => void saveSleep()}
          loading={loading}
        />
      </Sheet>
    </>
  );
};

export const SleepScreen = () => {
  const v3Sleep = useFlag("v3_sleep_setup");
  const onboardingComplete = useSessionStore((s) => s.onboardingComplete);
  const sleepSetupStep = useSessionStore((s) => s.sleepSetupStep ?? 0);
  const needsSetup = v3Sleep && onboardingComplete && sleepSetupStep < SLEEP_STEP_DONE;
  if (needsSetup) {
    return <SleepSetupBaselineScreen />;
  }
  return <SleepScreenMain />;
};
