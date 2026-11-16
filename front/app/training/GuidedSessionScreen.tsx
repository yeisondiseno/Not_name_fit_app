// React
import { useCallback, useEffect, useMemo, useReducer, useState } from "react";
// Libraries
import * as Crypto from "expo-crypto";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Text } from "@/ui/Text";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";

// Utils
import { todayIsoDate } from "@/db/database";
import { parseSessionExercises } from "@/plan/persist";
import { getPlanSessionByClientId } from "@/repositories/planSessionRepository";
import {
  deleteSessionDraft,
  loadSessionDraft,
  saveSessionDraft,
} from "@/repositories/sessionDraftRepository";
import { sessionReducer } from "@/training/sessionReducer";
import { initialSessionState } from "@/training/sessionTypes";
import { useSessionStore } from "@/stores/appStores";

// Types
import type { TrainingStackParamList } from "@/navigation/types";

export const GuidedSessionScreen = () => {
  const { t } = useTranslation("training");
  const navigation = useNavigation();
  const route = useRoute<RouteProp<TrainingStackParamList, "TrainingSession">>();
  const userId = useSessionStore((state) => state.userId);
  const [state, dispatch] = useReducer(sessionReducer, undefined, initialSessionState);
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const currentExerciseId = state.exerciseOrder[state.exerciseIndex] ?? null;

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }
    void (async () => {
      const existing = await loadSessionDraft(userId, route.params.sessionClientId);
      if (existing?.state.status === "active") {
        setStartedAt(existing.startedAt);
        dispatch({ type: "RESTORE", snapshot: existing.state });
        setLoading(false);
        return;
      }
      const session = await getPlanSessionByClientId(userId, route.params.sessionClientId);
      if (!session) {
        setLoading(false);
        return;
      }
      const exercises = parseSessionExercises(session.exercises).map((ex) => ex.exercise_id);
      const at = new Date().toISOString();
      setStartedAt(at);
      dispatch({
        type: "START",
        planSessionClientId: session.clientId,
        workoutLogClientId: Crypto.randomUUID(),
        logicalDate: todayIsoDate(),
        exerciseIds: exercises,
        workingSetsPlanned: Math.max(
          1,
          parseSessionExercises(session.exercises).reduce((sum, ex) => sum + (ex.sets ?? 1), 0),
        ),
      });
      setLoading(false);
    })();
  }, [route.params.sessionClientId, userId]);

  useEffect(() => {
    if (!userId || state.status === "idle" || !startedAt) {
      return;
    }
    void saveSessionDraft(userId, state, startedAt);
  }, [startedAt, state, userId]);

  const onFinish = useCallback(() => {
    dispatch({ type: "FINISH" });
    if (userId) {
      void deleteSessionDraft(userId, route.params.sessionClientId);
    }
    navigation.goBack();
  }, [navigation, route.params.sessionClientId, userId]);

  const statusLabel = useMemo(() => {
    if (state.status === "stopped_symptom") {
      return t("guided.stoppedSymptom", { defaultValue: "Stop — seek care if needed" });
    }
    if (state.status === "finished") {
      return t("guided.finished", { defaultValue: "Session finished" });
    }
    return t("guided.inProgress", { defaultValue: "Guided session" });
  }, [state.status, t]);

  if (loading) {
    return (
      <ScreenScroll>
        <Text>{t("common:loading", { defaultValue: "Loading…" })}</Text>
      </ScreenScroll>
    );
  }

  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h1">{statusLabel}</Text>
        <Card testID="guided-session-card">
          <Text variant="meta">
            {t("guided.setsProgress", {
              defaultValue: "{{done}} / {{planned}} working sets",
              done: state.workingSetsDone,
              planned: state.workingSetsPlanned,
            })}
          </Text>
          {currentExerciseId ? (
            <Text variant="body">{currentExerciseId}</Text>
          ) : (
            <Text variant="body">{t("guided.noExercise", { defaultValue: "No exercises" })}</Text>
          )}
        </Card>
        <Button
          label={t("guided.logWorkingSet", { defaultValue: "Log working set" })}
          testID="guided-log-working-set"
          disabled={state.status !== "active"}
          onPress={() => dispatch({ type: "LOG_SET", setType: "working", restSeconds: 90 })}
        />
        <Button
          label={t("guided.skipForNow", { defaultValue: "Skip for now" })}
          testID="guided-skip-for-now"
          variant="secondary"
          disabled={state.status !== "active"}
          onPress={() => dispatch({ type: "SKIP_FOR_NOW" })}
        />
        <Button
          label={t("guided.finish", { defaultValue: "Finish session" })}
          testID="guided-finish"
          onPress={onFinish}
        />
      </Stack>
    </ScreenScroll>
  );
};