// React
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
// Libraries
import * as Crypto from "expo-crypto";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

// Components
import { GuidedRestTimer } from "@/app/training/GuidedRestTimer";
import { GuidedSetLogCard, type GuidedSetDraft } from "@/app/training/GuidedSetLogCard";
import { Banner } from "@/ui/Banner";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Text } from "@/ui/Text";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";

// Hooks
import { useLogAction } from "@/hooks/useLogAction";
import { useRecoveryIndex } from "@/recovery/useRecoveryIndex";

// Utils
import { trackEvent } from "@/analytics/events";
import { logicalIsoDate } from "@/today/dayBoundary";
import { parseSessionExercises } from "@/plan/persist";
import { getLastLogsForExercise } from "@/repositories/exerciseLogRepository";
import { getPlanSessionByClientId } from "@/repositories/planSessionRepository";
import { getActiveUser } from "@/repositories/userRepository";
import {
  deleteSessionDraft,
  loadSessionDraft,
  saveSessionDraft,
  type SessionDraftBundle,
} from "@/repositories/sessionDraftRepository";
import {
  finishGuidedSession,
  persistGuidedSet,
  trackGuidedSessionStarted,
} from "@/training/guidedSessionPersist";
import { nextStep } from "@/training/nextStep";
import { sessionReducer } from "@/training/sessionReducer";
import { initialSessionState } from "@/training/sessionTypes";
import { stopSymptomMessage } from "@/safety/safetyCopy";
import { isStaleSessionDraft } from "@/training/sessionDraftStale";
import { pickSubstitute } from "@/training/substitute";
import { useSessionStore } from "@/stores/appStores";

// Types
import type { LocalPlanSession, TrainingPlace } from "@/domain/types";
import type { TrainingStackParamList } from "@/navigation/types";
import type { PlanExercise } from "@/plan/types";
import type { NextStepKind } from "@/training/nextStep";

const readTrainingPlace = (profileJson: string | null): TrainingPlace => {
  if (!profileJson) {
    return "gym";
  }
  try {
    const parsed = JSON.parse(profileJson) as { training_place?: TrainingPlace };
    return parsed.training_place === "home" ? "home" : "gym";
  } catch {
    return "gym";
  }
};

const setTypeForStep = (step: NextStepKind): "approach" | "probe" | "working" | null => {
  if (step === "approach" || step === "probe" || step === "working") {
    return step;
  }
  return null;
};

const setTypeLabelKey = (step: NextStepKind): string => {
  switch (step) {
    case "approach":
      return "guided.setApproach";
    case "probe":
      return "guided.setProbe";
    case "working":
      return "guided.setWorking";
    case "exercise_done":
      return "guided.exerciseDone";
    case "session_done":
      return "guided.sessionDone";
    default:
      return "guided.setWorking";
  }
};

export const GuidedSessionScreen = () => {
  const { t, i18n } = useTranslation(["training", "plan", "common"]);
  const navigation = useNavigation();
  const route = useRoute<RouteProp<TrainingStackParamList, "TrainingSession">>();
  const userId = useSessionStore((state) => state.userId);
  const { run, loading: saving } = useLogAction();
  const locale = i18n.language.startsWith("en") ? "en" : "es";
  const date = logicalIsoDate(new Date());
  const { data: recovery } = useRecoveryIndex(userId, date, locale);
  const startedTracked = useRef(false);

  const [state, dispatch] = useReducer(sessionReducer, undefined, initialSessionState);
  const [planSession, setPlanSession] = useState<LocalPlanSession | null>(null);
  const [exercises, setExercises] = useState<PlanExercise[]>([]);
  const [setDraft, setSetDraft] = useState<GuidedSetDraft>({ loadKg: "", reps: "", rir: "" });
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [bootLoading, setBootLoading] = useState(true);
  const [staleDraft, setStaleDraft] = useState<SessionDraftBundle | null>(null);

  const currentExerciseId = state.exerciseOrder[state.exerciseIndex] ?? null;
  const currentExercise = exercises.find((row) => row.id === currentExerciseId) ?? null;
  const band = recovery?.band ?? "green";

  const beginNewSession = useCallback((session: LocalPlanSession) => {
    const exerciseIds = parseSessionExercises(session.exercises).map((ex) => ex.id);
    setStartedAt(new Date().toISOString());
    startedTracked.current = false;
    dispatch({
      type: "START",
      planSessionClientId: session.clientId,
      workoutLogClientId: Crypto.randomUUID(),
      logicalDate: logicalIsoDate(new Date()),
      exerciseIds,
      workingSetsPlanned: Math.max(
        1,
        parseSessionExercises(session.exercises).reduce((sum, ex) => sum + (ex.sets ?? 1), 0),
      ),
    });
  }, []);

  const stepKind = useMemo((): NextStepKind => {
    if (!currentExerciseId || !currentExercise) {
      return "approach";
    }
    return nextStep({
      exerciseId: currentExerciseId,
      setsInExercise: state.setCountByExercise[currentExerciseId] ?? 0,
      targetWorkingSets: currentExercise.sets,
      probeDone: Boolean(state.probeDoneByExercise[currentExerciseId]),
      isLastExercise: state.exerciseIndex >= state.exerciseOrder.length - 1,
    });
  }, [currentExercise, currentExerciseId, state]);

  useEffect(() => {
    if (!userId || !currentExerciseId) {
      return;
    }
    void getLastLogsForExercise(userId, currentExerciseId).then((rows) => {
      const last = rows[rows.length - 1];
      const plan = exercises.find((row) => row.id === currentExerciseId);
      setSetDraft({
        loadKg: last?.loadKg != null ? String(last.loadKg) : "",
        reps: last?.reps != null ? String(last.reps) : String(plan?.rep_max ?? 8),
        rir: last?.rir != null ? String(last.rir) : String(plan?.rir_max ?? 2),
      });
    });
  }, [currentExerciseId, exercises, userId]);

  useEffect(() => {
    if (!userId) {
      setBootLoading(false);
      return;
    }
    void (async () => {
      const existing = await loadSessionDraft(userId, route.params.sessionClientId);
      const session = await getPlanSessionByClientId(userId, route.params.sessionClientId);
      setPlanSession(session);
      if (session) {
        setExercises(parseSessionExercises(session.exercises));
      }
      if (existing?.state.status === "active") {
        if (isStaleSessionDraft(existing.state.logicalDate)) {
          setStaleDraft(existing);
          setBootLoading(false);
          return;
        }
        setStartedAt(existing.startedAt);
        dispatch({ type: "RESTORE", snapshot: existing.state });
        setBootLoading(false);
        return;
      }
      if (!session) {
        setBootLoading(false);
        return;
      }
      beginNewSession(session);
      setBootLoading(false);
    })();
  }, [beginNewSession, route.params.sessionClientId, userId]);

  useEffect(() => {
    if (state.status !== "active" || startedTracked.current) {
      return;
    }
    startedTracked.current = true;
    trackGuidedSessionStarted(state.sessionType);
  }, [state.sessionType, state.status]);

  useEffect(() => {
    if (!userId || state.status === "idle" || !startedAt) {
      return;
    }
    void saveSessionDraft(userId, state, startedAt);
  }, [startedAt, state, userId]);

  const applySetLog = useCallback(
    async (
      setType: "approach" | "probe" | "working",
      options?: { setState?: "done" | "couldnt"; painFlag?: boolean },
    ) => {
      if (!userId || state.status !== "active") {
        return;
      }
      const restSeconds = setType === "working" ? 90 : 60;
      const event = { type: "LOG_SET" as const, setType, restSeconds };
      const next = sessionReducer(state, event);
      const reps = Number(setDraft.reps) || currentExercise?.rep_max || 8;
      const loadKg = setDraft.loadKg ? Number(setDraft.loadKg) : null;
      const rir = setDraft.rir ? Number(setDraft.rir) : null;
      dispatch(event);
      try {
        await persistGuidedSet({
          userId,
          state: next,
          setType,
          restSeconds,
          reps,
          loadKg,
          rir,
          setState: options?.setState,
          painFlag: options?.painFlag,
        });
      } catch {
        dispatch({ type: "RESTORE", snapshot: state });
      }
    },
    [currentExercise, setDraft, state, userId],
  );

  const onLogStep = useCallback(() => {
    const setType = setTypeForStep(stepKind);
    if (!setType) {
      return;
    }
    void applySetLog(setType);
  }, [applySetLog, stepKind]);

  const onNextExercise = useCallback(() => {
    dispatch({ type: "ADVANCE_EXERCISE" });
  }, []);

  const onHow = useCallback(
    (result: "done" | "cant" | "pain" | "equipment") => {
      if (result === "pain") {
        dispatch({ type: "HOW", result: "pain" });
        const setType = setTypeForStep(stepKind);
        if (setType) {
          void applySetLog(setType, { painFlag: true });
        }
        return;
      }
      if (result === "cant") {
        const setType = setTypeForStep(stepKind) ?? "working";
        void applySetLog(setType, { setState: "couldnt" });
        return;
      }
      if (result === "equipment" && currentExerciseId) {
        const alt = pickSubstitute(
          currentExercise?.substitutes,
          state.exerciseOrder,
          currentExerciseId,
        );
        if (alt) {
          dispatch({
            type: "SUBSTITUTE",
            fromExerciseId: currentExerciseId,
            toExerciseId: alt,
          });
          trackEvent("exercise_substituted", {});
        }
      }
    },
    [applySetLog, currentExercise, currentExerciseId, state.exerciseOrder, stepKind],
  );

  const onFinishStalePartial = useCallback(() => {
    if (!userId || !planSession || !staleDraft) {
      return;
    }
    void run(async () => {
      const user = await getActiveUser();
      const place = readTrainingPlace(user?.profileJson ?? null);
      await finishGuidedSession({
        userId,
        state: staleDraft.state,
        kind: planSession.kind,
        scheduledDate: staleDraft.state.logicalDate,
        durationMin: planSession.plannedMinutes,
        rpe: 6,
        bandApplied: band,
        place,
      });
      await deleteSessionDraft(userId, route.params.sessionClientId);
      setStaleDraft(null);
      navigation.goBack();
    });
  }, [band, navigation, planSession, route.params.sessionClientId, run, staleDraft, userId]);

  const onDiscardStale = useCallback(() => {
    if (!userId || !planSession) {
      return;
    }
    void (async () => {
      await deleteSessionDraft(userId, route.params.sessionClientId);
      setStaleDraft(null);
      beginNewSession(planSession);
    })();
  }, [beginNewSession, planSession, route.params.sessionClientId, userId]);

  const onFinish = useCallback(() => {
    if (!userId || !planSession) {
      return;
    }
    void run(async () => {
      const user = await getActiveUser();
      const place = readTrainingPlace(user?.profileJson ?? null);
      await finishGuidedSession({
        userId,
        state,
        kind: planSession.kind,
        scheduledDate: planSession.scheduledOn,
        durationMin: planSession.plannedMinutes,
        rpe: 6,
        bandApplied: band,
        place,
      });
      await deleteSessionDraft(userId, route.params.sessionClientId);
      dispatch({ type: "FINISH" });
      navigation.goBack();
    });
  }, [band, navigation, planSession, route.params.sessionClientId, run, state, userId]);

  const statusLabel = useMemo(() => {
    if (state.status === "stopped_symptom") {
      return t("guided.stoppedTitle", { defaultValue: "Stop training" });
    }
    if (state.status === "finished") {
      return t("guided.finished", { defaultValue: "Session finished" });
    }
    return t("guided.inProgress", { defaultValue: "Guided session" });
  }, [state.status, t]);

  const exerciseLabel = currentExercise
    ? t(currentExercise.name_key, { ns: "plan" })
    : currentExerciseId ?? t("guided.noExercise", { defaultValue: "No exercises" });

  const primaryCta = useMemo(() => {
    if (stepKind === "exercise_done") {
      return t("guided.nextExercise", { defaultValue: "Next exercise" });
    }
    if (stepKind === "session_done") {
      return t("guided.finish", { defaultValue: "Finish session" });
    }
    if (stepKind === "approach") {
      return t("guided.logApproach", { defaultValue: "Log approach set" });
    }
    if (stepKind === "probe") {
      return t("guided.logProbe", { defaultValue: "Log probe set" });
    }
    return t("guided.logWorkingSet", { defaultValue: "Log working set" });
  }, [stepKind, t]);

  if (bootLoading) {
    return (
      <ScreenScroll>
        <Text>{t("common:loading", { defaultValue: "Loading…" })}</Text>
      </ScreenScroll>
    );
  }

  if (staleDraft) {
    return (
      <ScreenScroll>
        <Stack>
          <Text variant="h1">
            {t("guided.staleTitle", { defaultValue: "Session from another day" })}
          </Text>
          <Text>
            {t("guided.staleBody", {
              defaultValue:
                "You have an unfinished session from {{date}}. Finish it as partial or discard the draft.",
              date: staleDraft.state.logicalDate,
            })}
          </Text>
          <Button
            label={t("guided.finishPartial", { defaultValue: "Finish as partial" })}
            testID="guided-stale-finish-partial"
            disabled={saving}
            onPress={onFinishStalePartial}
          />
          <Button
            label={t("guided.discardDraft", { defaultValue: "Discard draft" })}
            testID="guided-stale-discard"
            variant="secondary"
            disabled={saving}
            onPress={onDiscardStale}
          />
        </Stack>
      </ScreenScroll>
    );
  }

  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h1">{statusLabel}</Text>
        {state.status === "stopped_symptom" ? (
          <Banner live variant="warning" message={stopSymptomMessage(locale)} />
        ) : null}
        <Card testID="guided-session-card">
          <Text variant="meta">
            {t("guided.setsProgress", {
              defaultValue: "{{done}} / {{planned}} working sets",
              done: state.workingSetsDone,
              planned: state.workingSetsPlanned,
            })}
          </Text>
        </Card>
        {setTypeForStep(stepKind) ? (
          <GuidedSetLogCard
            exerciseLabel={exerciseLabel}
            stepKind={stepKind}
            draft={setDraft}
            onChange={(patch) => setSetDraft((prev) => ({ ...prev, ...patch }))}
            setTypeLabel={t(setTypeLabelKey(stepKind), {
              defaultValue:
                stepKind === "probe"
                  ? "Finding your weight — does not count toward outcome"
                  : stepKind === "approach"
                    ? "Warm-up set"
                    : "Working set",
            })}
            t={t}
          />
        ) : (
          <Card>
            <Text variant="body">{t(setTypeLabelKey(stepKind))}</Text>
          </Card>
        )}
        <GuidedRestTimer
          endsAtMs={state.pendingRestEndsAt}
          onDismiss={() => dispatch({ type: "REST_ACK" })}
          t={t}
        />
        <Button
          label={primaryCta}
          testID="guided-primary-cta"
          disabled={state.status !== "active" || saving}
          onPress={() => {
            if (stepKind === "exercise_done") {
              onNextExercise();
              return;
            }
            if (stepKind === "session_done") {
              onFinish();
              return;
            }
            onLogStep();
          }}
        />
        <Text variant="labelLg">{t("guided.howLabel", { defaultValue: "How did it go?" })}</Text>
        <Stack gap="md">
          <Button
            label={t("guided.howPain", { defaultValue: "Pain" })}
            testID="guided-how-pain"
            variant="secondary"
            disabled={state.status !== "active" || saving}
            onPress={() => onHow("pain")}
          />
          <Button
            label={t("guided.howCant", { defaultValue: "Couldn't finish the set" })}
            testID="guided-how-cant"
            variant="secondary"
            disabled={state.status !== "active" || saving}
            onPress={() => onHow("cant")}
          />
          <Button
            label={t("guided.howEquipment", { defaultValue: "Equipment unavailable" })}
            testID="guided-how-equipment"
            variant="secondary"
            disabled={state.status !== "active" || saving}
            onPress={() => onHow("equipment")}
          />
        </Stack>
        <Button
          label={t("guided.skipForNow", { defaultValue: "Skip for now" })}
          testID="guided-skip-for-now"
          variant="ghost"
          disabled={state.status !== "active" || saving}
          onPress={() => dispatch({ type: "SKIP_FOR_NOW" })}
        />
        {stepKind !== "session_done" ? (
          <Button
            label={t("guided.finishEarly", { defaultValue: "Finish session" })}
            testID="guided-finish"
            variant="ghost"
            disabled={saving}
            onPress={onFinish}
          />
        ) : null}
      </Stack>
    </ScreenScroll>
  );
};