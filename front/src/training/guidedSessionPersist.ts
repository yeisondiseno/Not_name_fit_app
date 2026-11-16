import { bucketSetCount } from "@/analytics/buckets";
import { trackEvent } from "@/analytics/events";
import type { SessionKind, SessionOutcome, TrainingPlace } from "@/domain/types";
import { EFFORT_RPE, KIND_SOURCE, KIND_TYPE } from "@/plan/sessionLog";
import {
  countSetsForWorkout,
  insertExerciseLogV3,
} from "@/repositories/exerciseLogRepository";
import { insertWorkoutLog } from "@/repositories/workoutRepository";
import { deriveSessionOutcome } from "@/training/outcomeRule";
import type { GuidedSessionState } from "@/training/sessionTypes";

const defaultRepsForExercise = (exerciseId: string): number => {
  void exerciseId;
  return 8;
};

const analyticsSessionType = (
  sessionType: GuidedSessionState["sessionType"],
): "normal" | "deload" => (sessionType === "deload" ? "deload" : "normal");

export const persistGuidedSet = async (input: {
  userId: string;
  state: GuidedSessionState;
  setType: "approach" | "probe" | "working";
  restSeconds?: number;
  reps?: number;
  loadKg?: number | null;
  rir?: number | null;
  setState?: "done" | "skipped" | "couldnt";
  painFlag?: boolean;
}): Promise<void> => {
  const exerciseId = input.state.exerciseOrder[input.state.exerciseIndex];
  if (!exerciseId) {
    return;
  }
  const setIndex = await countSetsForWorkout(input.userId, input.state.workoutLogClientId);
  const reps = input.reps ?? defaultRepsForExercise(exerciseId);
  await insertExerciseLogV3(input.userId, {
    workoutLogClientId: input.state.workoutLogClientId,
    exerciseId,
    setIndex,
    exerciseOrder: input.state.exerciseIndex,
    setType: input.setType,
    setState: input.setState ?? "done",
    reps,
    loadKg: input.loadKg,
    rir: input.rir,
    restSeconds: input.restSeconds ?? null,
    painFlag: input.painFlag,
  });
  trackEvent("session_sets_logged", {
    sets_logged: bucketSetCount(input.state.workingSetsDone + (input.setType === "working" ? 1 : 0)),
    sets_planned: bucketSetCount(input.state.workingSetsPlanned),
  });
};

export const finishGuidedSession = async (input: {
  userId: string;
  state: GuidedSessionState;
  kind: SessionKind;
  scheduledDate: string;
  durationMin: number;
  rpe: number;
  bandApplied: "green" | "yellow" | "red" | null;
  place: TrainingPlace;
  clientOutcome?: "done" | "adjusted";
}): Promise<SessionOutcome> => {
  const clientOutcome =
    input.clientOutcome ??
    (input.state.status === "stopped_symptom" ? "adjusted" : "done");
  const outcome = deriveSessionOutcome(
    clientOutcome,
    input.state.workingSetsDone,
    input.state.workingSetsPlanned,
  );
  await insertWorkoutLog(input.userId, {
    clientId: input.state.workoutLogClientId,
    date: input.scheduledDate,
    type: KIND_TYPE[input.kind],
    durationMin: input.durationMin,
    rpe: input.rpe,
    planSessionClientId: input.state.planSessionClientId,
    outcome,
    sessionType: input.state.sessionType,
    place: input.place,
    setsDone: input.state.workingSetsDone,
    setsPlanned: input.state.workingSetsPlanned,
    substitutionCount: input.state.substitutionCount,
    bandApplied: input.bandApplied,
    source: KIND_SOURCE[input.kind],
  });
  const finishedOutcome =
    outcome === "partial" || outcome === "skipped" || outcome === "done" || outcome === "adjusted"
      ? outcome
      : "done";
  trackEvent("session_finished", {
    outcome: finishedOutcome === "adjusted" ? "adjusted" : finishedOutcome,
    session_type: analyticsSessionType(input.state.sessionType),
  });
  if (
    input.bandApplied &&
    (outcome === "done" || outcome === "adjusted" || outcome === "skipped" || outcome === "replaced")
  ) {
    trackEvent("session_logged", { outcome, band: input.bandApplied });
  }
  return outcome;
};

export const trackGuidedSessionStarted = (sessionType: GuidedSessionState["sessionType"]): void => {
  trackEvent("session_started", { session_type: analyticsSessionType(sessionType) });
};