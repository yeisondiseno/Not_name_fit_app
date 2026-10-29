// React
import { useCallback, useEffect, useMemo, useState } from "react";
// Libraries
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

// Components
import { BandPill } from "@/ui/BandPill";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { Sheet } from "@/ui/Sheet";
import { Slider } from "@/ui/Slider";
import { Text } from "@/ui/Text";
import { TextField } from "@/ui/TextField";
import { SessionExerciseDetails, type DetailDraft } from "@/app/training/SessionExerciseDetails";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";

// Hooks
import { useLogAction } from "@/hooks/useLogAction";
import { useRecoveryIndex } from "@/recovery/useRecoveryIndex";

// Utils
import { todayIsoDate } from "@/db/database";
import { adjustSession } from "@/plan/adjustSession";
import { parseSessionExercises } from "@/plan/persist";
import { logPlanSession, type ExerciseDetailWrite } from "@/plan/sessionLog";
import { getActivePainAreaIds } from "@/pain/painStore";
import { getLastLogsForExercise } from "@/repositories/exerciseLogRepository";
import { getPlanSessionByClientId } from "@/repositories/planSessionRepository";
import { getWorkoutLogForPlanSession } from "@/repositories/workoutRepository";
import { useSessionStore } from "@/stores/appStores";

// Types
import type { LocalPlanSession, SessionOutcome } from "@/domain/types";
import type { TrainingStackParamList } from "@/navigation/types";
import type { PlanExercise } from "@/plan/types";

export const SessionScreen = () => {
  const { t, i18n } = useTranslation(["training", "plan", "today", "common", "exercise"]);
  const navigation = useNavigation();
  const route = useRoute<RouteProp<TrainingStackParamList, "TrainingSession">>();
  const userId = useSessionStore((state) => state.userId);
  const { run, loading } = useLogAction();
  const date = todayIsoDate();
  const locale = i18n.language.startsWith("en") ? "en" : "es";
  const { data: recovery } = useRecoveryIndex(userId, date, locale);

  const [row, setRow] = useState<LocalPlanSession | null>(null);
  const [outcome, setOutcome] = useState<SessionOutcome | null>(null);
  const [rpe, setRpe] = useState<number | null>(null);
  const [duration, setDuration] = useState("");
  const [whyOpen, setWhyOpen] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [details, setDetails] = useState<Record<string, DetailDraft>>({});
  const [alreadyLogged, setAlreadyLogged] = useState(false);
  const [painAreas, setPainAreas] = useState<string[]>([]);

  useEffect(() => {
    if (!userId) {
      setPainAreas([]);
      return;
    }
    void getActivePainAreaIds(userId).then(setPainAreas).catch(() => setPainAreas([]));
  }, [userId, route.params.sessionClientId]);

  useEffect(() => {
    if (!userId) {
      return;
    }
    void (async () => {
      const session = await getPlanSessionByClientId(userId, route.params.sessionClientId);
      setRow(session);
      if (session) {
        setDuration(String(session.plannedMinutes));
      }
      const existing = await getWorkoutLogForPlanSession(userId, route.params.sessionClientId);
      setAlreadyLogged(Boolean(existing));
      if (session) {
        const drafts: Record<string, DetailDraft> = {};
        for (const exercise of parseSessionExercises(session.exercises)) {
          const last = await getLastLogsForExercise(userId, exercise.id);
          const lastSet = last[last.length - 1];
          drafts[exercise.id] = {
            loadKg: lastSet?.loadKg != null ? String(lastSet.loadKg) : "",
            reps: lastSet?.reps != null ? String(lastSet.reps) : String(exercise.rep_max),
            rir: lastSet?.rir != null ? String(lastSet.rir) : String(exercise.rir_max),
          };
        }
        setDetails(drafts);
      }
    })();
  }, [userId, route.params.sessionClientId]);

  useEffect(() => {
    if (!row) {
      return;
    }
    navigation.setOptions({ title: t(row.nameKey, { ns: "plan" }) });
  }, [row, navigation, t]);

  const exercises: PlanExercise[] = useMemo(
    () => (row ? parseSessionExercises(row.exercises) : []),
    [row],
  );
  const band = recovery?.band ?? "green";
  const confidence = recovery?.confidence ?? "low";
  const adjusted = useMemo(() => {
    if (!row) {
      return null;
    }
    return adjustSession(
      {
        day_index: row.dayIndex,
        weekday: row.weekday,
        kind: row.kind,
        name_key: row.nameKey,
        planned_minutes: row.plannedMinutes,
        recurring_activity_kind: null,
        exercises,
      },
      band,
      confidence,
      painAreas,
    );
  }, [row, exercises, band, confidence, painAreas]);

  const save = useCallback(
    async (nextOutcome: SessionOutcome, nextRpe: number): Promise<void> => {
      if (!userId || !row) {
        return;
      }
      const minutes = Number(duration) || row.plannedMinutes;
      const shownExercises = adjusted?.session.exercises ?? exercises;
      const detailWrites: ExerciseDetailWrite[] = showDetail
        ? shownExercises.map((exercise) => {
            const draft = details[exercise.id];
            return {
              exerciseId: exercise.id,
              setIndex: 1,
              loadKg: draft?.loadKg ? Number(draft.loadKg) : null,
              reps: draft?.reps ? Number(draft.reps) : null,
              rir: draft?.rir ? Number(draft.rir) : null,
            };
          })
        : [];
      const saved = await run(
        async () => {
          await logPlanSession({
            userId,
            date: row.scheduledOn,
            kind: row.kind,
            durationMin: minutes,
            rpe: nextRpe,
            planSessionClientId: row.clientId,
            outcome: nextOutcome,
            bandApplied: band,
            details: detailWrites,
          });
        },
        nextOutcome === "skipped" ? { successMessage: t("skippedSaved") } : undefined,
      );
      if (saved) navigation.goBack();
    },
    [userId, row, duration, showDetail, details, adjusted, exercises, run, band, t, navigation],
  );

  const handleOutcome = (value: SessionOutcome): void => {
    setOutcome(value);
    if (value === "skipped") void save("skipped", 1);
  };

  const shown = adjusted?.session.exercises ?? exercises;
  const copyKey = adjusted?.copy_key?.replace("training.", "") ?? null;

  return (
    <>
      <ScreenScroll>
        <Stack>
          {row ? (
            <Text variant="h2" accessibilityRole="header">
              {t(row.nameKey, { ns: "plan" })}
            </Text>
          ) : null}
          <BandPill band={band} label={t(`today:band_${band}`)} />
          {copyKey ? (
            <>
              <Text>{t(copyKey, adjusted?.copy_params)}</Text>
              <Button
                label={t("why")}
                accessibilityLabel={t("whyTitle")}
                variant="ghost"
                onPress={() => setWhyOpen(true)}
              />
            </>
          ) : null}
          <Card>
            <Stack gap="md">
              <Text variant="h3" accessibilityRole="header">
                {t("sessionList")}
              </Text>
              {shown.map((exercise) => (
                <Text key={exercise.id}>
                  {`${t(exercise.name_key, { ns: "plan" })} · ${t("setsRepsRir", {
                    sets: exercise.sets,
                    reps: `${exercise.rep_min}–${exercise.rep_max}`,
                    rir: `${exercise.rir_min}–${exercise.rir_max}`,
                  })}`}
                </Text>
              ))}
            </Stack>
          </Card>
          {!alreadyLogged ? (
            <>
              <Text variant="labelLg" accessible={false}>
                {t("outcomeLabel")}
              </Text>
              <SegmentedControl
                vertical
                label={t("outcomeLabel")}
                value={outcome}
                onChange={handleOutcome}
                options={[
                  { value: "done" as const, label: t("outcomeDone") },
                  { value: "adjusted" as const, label: t("outcomeAdjusted") },
                  {
                    value: "skipped" as const,
                    label: t("outcomeSkipped"),
                    accessibilityHint: t("skipHint"),
                  },
                ]}
              />
              {outcome && outcome !== "skipped" ? (
                <>
                  <TextField
                    label={t("exercise:durationLabel")}
                    value={duration}
                    onChangeText={setDuration}
                    keyboardType="number-pad"
                  />
                  <Slider
                    label={t("rpeLabel")}
                    min={1}
                    max={10}
                    value={rpe}
                    onChange={setRpe}
                    testID="session-rpe"
                  />
                  <Button
                    label={t("detailToggle")}
                    variant="ghost"
                    accessibilityState={{ expanded: showDetail }}
                    onPress={() => setShowDetail((value) => !value)}
                  />
                  {showDetail ? (
                    <SessionExerciseDetails
                      exercises={shown}
                      details={details}
                      onChange={(exerciseId, draft) =>
                        setDetails((current) => ({ ...current, [exerciseId]: draft }))
                      }
                      t={t}
                    />
                  ) : null}
                  <Button
                    label={t("saveSession")}
                    onPress={() => rpe !== null && outcome ? void save(outcome, rpe) : undefined}
                    disabled={rpe === null}
                    keepAccessible
                    accessibilityHint={rpe === null ? t("saveHint") : undefined}
                    loading={loading}
                    fullWidth
                  />
                </>
              ) : null}
            </>
          ) : (
            <Text muted>{t("weekStatusLogged")}</Text>
          )}
        </Stack>
      </ScreenScroll>
      <Sheet title={t("whyTitle")} visible={whyOpen} onClose={() => setWhyOpen(false)}>
        <Text>{t("adjust.whyBody")}</Text>
      </Sheet>
    </>
  );
};
