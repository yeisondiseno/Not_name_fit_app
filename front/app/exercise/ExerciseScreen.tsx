// React
import { useEffect, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Sheet } from "@/ui/Sheet";
import { Text } from "@/ui/Text";
import { WorkoutLogForm } from "@/ui/WorkoutLogForm";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";

// Utils
import { todayIsoDate } from "@/db/database";
import { computeAndPersistRecoveryIndex } from "@/recovery/useRecoveryIndex";
import {
  deleteWorkoutLog,
  getWorkoutLog,
  getWorkoutLogsRange,
  upsertWorkoutLog,
} from "@/repositories/workoutRepository";
import { useLocaleStore, useSessionStore } from "@/stores/appStores";

// Types
import type { WorkoutType } from "@/domain/types";

export const ExerciseScreen = () => {
  const { t, i18n } = useTranslation("exercise");
  const userId = useSessionStore((state) => state.userId);
  const localeOverride = useLocaleStore((state) => state.localeOverride);
  const locale = localeOverride ?? (i18n.language.startsWith("en") ? "en" : "es");
  const date = todayIsoDate();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [type, setType] = useState<WorkoutType>("strength");
  const [duration, setDuration] = useState("45");
  const [rpe, setRpe] = useState(6);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    if (!userId) {
      return;
    }
    void (async () => {
      const existing = await getWorkoutLog(userId, date);
      if (existing) {
        setType(existing.type);
        setDuration(String(existing.durationMin));
        setRpe(existing.rpe);
      }
      const logs = await getWorkoutLogsRange(userId, "1970-01-01", date);
      setHistory(
        logs.slice(0, 7).map((log) => `${log.date} · ${log.type} · ${log.durationMin}m · RPE ${log.rpe}`),
      );
    })();
  }, [userId, date]);

  const refreshHistory = async (): Promise<void> => {
    if (!userId) {
      return;
    }
    const logs = await getWorkoutLogsRange(userId, "1970-01-01", date);
    setHistory(
      logs.slice(0, 7).map((log) => `${log.date} · ${log.type} · ${log.durationMin}m · RPE ${log.rpe}`),
    );
  };

  const saveWorkout = async (): Promise<void> => {
    if (!userId) {
      return;
    }
    setLoading(true);
    await upsertWorkoutLog(userId, date, type, Number(duration), rpe);
    await computeAndPersistRecoveryIndex(userId, date, locale);
    await refreshHistory();
    setLoading(false);
    setSheetOpen(false);
  };

  const handleNoTrain = async (): Promise<void> => {
    if (!userId) {
      return;
    }
    await deleteWorkoutLog(userId, date);
    await computeAndPersistRecoveryIndex(userId, date, locale);
    await refreshHistory();
  };

  return (
    <>
      <ScreenScroll>
        <Stack>
          <Text muted>{t("loadHint")}</Text>
          <Button label={t("logToday")} onPress={() => setSheetOpen(true)} fullWidth />
          <Button
            label={t("didntTrain", { ns: "common" })}
            variant="secondary"
            onPress={() => void handleNoTrain()}
            fullWidth
          />
          <Card>
            <Stack gap="md">
              <Text variant="h3">{t("historyTitle")}</Text>
              {history.length === 0 ? (
                <Text muted>{t("emptyHistory")}</Text>
              ) : (
                history.map((line) => (
                  <Text key={line} variant="meta">
                    {line}
                  </Text>
                ))
              )}
            </Stack>
          </Card>
        </Stack>
      </ScreenScroll>
      <Sheet title={t("logToday")} visible={sheetOpen} onClose={() => setSheetOpen(false)}>
        <WorkoutLogForm
          type={type}
          duration={duration}
          rpe={rpe}
          onTypeChange={setType}
          onDurationChange={setDuration}
          onRpeChange={setRpe}
          onSubmit={() => void saveWorkout()}
          loading={loading}
        />
      </Sheet>
    </>
  );
};
