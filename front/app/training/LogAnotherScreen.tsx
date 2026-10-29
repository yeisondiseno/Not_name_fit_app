// React
import { useCallback, useState } from "react";
// Libraries
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Sheet } from "@/ui/Sheet";
import { Text } from "@/ui/Text";
import { WorkoutLogForm } from "@/ui/WorkoutLogForm";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";

// Hooks
import { useLogAction } from "@/hooks/useLogAction";
import { useTrainingHome } from "@/hooks/useTrainingHome";

// Utils
import { todayIsoDate } from "@/db/database";
import { nextFreeDay } from "@/plan/persist";
import { logPlanSession } from "@/plan/sessionLog";
import { movePlanSession } from "@/repositories/planSessionRepository";
import { upsertWorkoutLog } from "@/repositories/workoutRepository";

// Types
import type { WorkoutType } from "@/domain/types";

const MAX_MINUTES = 600;

const parseMinutes = (raw: string): number | null => {
  const value = Number(raw);
  return Number.isInteger(value) && value >= 1 && value <= MAX_MINUTES ? value : null;
};

export const LogAnotherScreen = () => {
  const { t, i18n } = useTranslation(["training", "exercise", "plan", "common"]);
  const navigation = useNavigation();
  const locale = i18n.language.startsWith("en") ? "en" : "es";
  const { run, loading, userId } = useLogAction();
  const [tick, setTick] = useState(0);
  const home = useTrainingHome(locale, tick);
  const date = todayIsoDate();
  const [type, setType] = useState<WorkoutType>("strength");
  const [duration, setDuration] = useState("45");
  const [durationError, setDurationError] = useState<string | null>(null);
  const [rpe, setRpe] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setTick((value) => value + 1);
    }, []),
  );

  const pending = home.todaySessions.find(
    (session) => session.kind !== "recurring_block" && !home.logsBySession[session.clientId],
  );
  const occupied = home.weekSessions.map((session) => session.scheduledOn);
  const freeDay = nextFreeDay(occupied, date);

  const saveFree = async (): Promise<void> => {
    const minutes = parseMinutes(duration);
    if (minutes === null) {
      setDurationError(t("exercise:durationError"));
      return;
    }
    if (!userId || rpe === null) {
      return;
    }
    const saved = await run(async () => {
      await upsertWorkoutLog(userId, date, type, minutes, rpe);
    });
    if (!saved) {
      return;
    }
    if (pending) {
      setSheetOpen(true);
      return;
    }
    navigation.goBack();
  };

  const handleMove = async (): Promise<void> => {
    if (!userId || !pending || !freeDay) {
      return;
    }
    const [y, m, d] = freeDay.split("-").map(Number);
    const js = new Date(y ?? 0, (m ?? 1) - 1, d ?? 1).getDay();
    await movePlanSession(userId, pending.clientId, freeDay, js === 0 ? 7 : js);
    setSheetOpen(false);
    navigation.goBack();
  };

  const handleReplace = async (): Promise<void> => {
    if (!userId || !pending) {
      return;
    }
    await run(
      async () => {
        await logPlanSession({
          userId,
          date,
          kind: pending.kind,
          durationMin: pending.plannedMinutes,
          rpe: 1,
          planSessionClientId: pending.clientId,
          outcome: "replaced",
          bandApplied: home.recovery?.band ?? "green",
        });
      },
      { successMessage: t("replacedSaved") },
    );
    setSheetOpen(false);
    navigation.goBack();
  };

  return (
    <>
      <ScreenScroll>
        <Stack>
          <Text variant="h2" accessibilityRole="header">
            {t("logAnother")}
          </Text>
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
            onSubmit={() => void saveFree()}
            loading={loading}
          />
        </Stack>
      </ScreenScroll>
      <Sheet
        title={pending ? t("freeOnPlanTitle", { name: t(pending.nameKey, { ns: "plan" }) }) : ""}
        visible={sheetOpen}
        onClose={() => {
          setSheetOpen(false);
          navigation.goBack();
        }}
      >
        <Stack>
          {freeDay ? (
            <Button label={t("freeMove", { date: freeDay })} onPress={() => void handleMove()} fullWidth />
          ) : null}
          <Button label={t("freeReplace")} variant="secondary" onPress={() => void handleReplace()} fullWidth />
          <Button
            label={t("freeKeep")}
            variant="ghost"
            onPress={() => {
              setSheetOpen(false);
              navigation.goBack();
            }}
            fullWidth
          />
        </Stack>
      </Sheet>
    </>
  );
};
