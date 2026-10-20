// React
import { useCallback, useEffect, useState } from "react";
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

// Hooks
import { useLogAction } from "@/hooks/useLogAction";

// Utils
import { todayIsoDate } from "@/db/database";
import {
  deleteWorkoutLog,
  getWorkoutLog,
  getWorkoutLogsRange,
  upsertWorkoutLog,
} from "@/repositories/workoutRepository";

// Types
import type { WorkoutLog, WorkoutType } from "@/domain/types";

// Constants
const HISTORY_LIMIT = 7;
const MAX_MINUTES = 600;

const parseMinutes = (raw: string): number | null => {
  const value = Number(raw);
  return Number.isInteger(value) && value >= 1 && value <= MAX_MINUTES ? value : null;
};

export const ExerciseScreen = () => {
  const { t, i18n } = useTranslation(["exercise", "common"]);
  const { run, loading, userId } = useLogAction();
  const date = todayIsoDate();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [type, setType] = useState<WorkoutType>("strength");
  const [duration, setDuration] = useState("45");
  const [durationError, setDurationError] = useState<string | null>(null);
  const [rpe, setRpe] = useState<number | null>(null);
  const [history, setHistory] = useState<WorkoutLog[]>([]);
  const dateFormat = new Intl.DateTimeFormat(i18n.language.startsWith("en") ? "en-US" : "es-CO", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  const refreshHistory = useCallback(
    async (uid: string): Promise<void> => {
      const logs = await getWorkoutLogsRange(uid, "1970-01-01", date);
      setHistory(logs.slice(0, HISTORY_LIMIT));
    },
    [date],
  );

  // External system: local SQLite reads for today's workout and recent history.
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
      await refreshHistory(userId);
    })().catch(() => undefined);
  }, [userId, date, refreshHistory]);

  const saveWorkout = async (): Promise<void> => {
    const minutes = parseMinutes(duration);
    if (minutes === null) {
      setDurationError(t("durationError"));
      return;
    }
    if (!userId || rpe === null) {
      return;
    }
    setDurationError(null);
    const saved = await run(async () => {
      await upsertWorkoutLog(userId, date, type, minutes, rpe);
    });
    if (saved) {
      await refreshHistory(userId).catch(() => undefined);
      setSheetOpen(false);
    }
  };

  const restoreWorkout = async (previous: WorkoutLog): Promise<void> => {
    if (!userId) {
      return;
    }
    await run(async () => {
      await upsertWorkoutLog(userId, date, previous.type, previous.durationMin, previous.rpe);
    });
    await refreshHistory(userId).catch(() => undefined);
  };

  const handleNoTrain = async (): Promise<void> => {
    if (!userId) {
      return;
    }
    const previous = await getWorkoutLog(userId, date).catch(() => null);
    const saved = await run(() => deleteWorkoutLog(userId, date), {
      successMessage: t("noTrainSaved"),
      action: previous
        ? { label: t("common:undo"), onPress: () => void restoreWorkout(previous) }
        : undefined,
    });
    if (saved) {
      await refreshHistory(userId).catch(() => undefined);
    }
  };

  return (
    <>
      <ScreenScroll>
        <Stack>
          <Text muted>{t("loadHint")}</Text>
          <Button label={t("logToday")} onPress={() => setSheetOpen(true)} fullWidth />
          <Button
            label={t("common:didntTrain")}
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
                history.map((log) => (
                  <Text key={log.id} variant="meta">
                    {t("historyItem", {
                      date: dateFormat.format(new Date(`${log.date}T12:00:00`)),
                      type: t(`type_${log.type}`),
                      minutes: log.durationMin,
                      rpe: log.rpe,
                    })}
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
          durationError={durationError}
          rpe={rpe}
          onTypeChange={setType}
          onDurationChange={(value) => {
            setDuration(value);
            setDurationError(null);
          }}
          onRpeChange={setRpe}
          onSubmit={() => void saveWorkout()}
          loading={loading}
        />
      </Sheet>
    </>
  );
};
