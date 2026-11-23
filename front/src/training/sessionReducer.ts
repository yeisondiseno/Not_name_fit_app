import {
  initialSessionState,
  type GuidedSessionState,
  type SessionEvent,
} from "@/training/sessionTypes";

export const sessionReducer = (state: GuidedSessionState, event: SessionEvent): GuidedSessionState => {
  switch (event.type) {
    case "START":
      return {
        ...initialSessionState(),
        status: "active",
        planSessionClientId: event.planSessionClientId,
        workoutLogClientId: event.workoutLogClientId,
        logicalDate: event.logicalDate,
        sessionType: event.sessionType ?? "normal",
        exerciseOrder: [...event.exerciseIds],
        exerciseIndex: 0,
        workingSetsPlanned: event.workingSetsPlanned,
      };
    case "LOG_SET": {
      if (state.status !== "active") {
        return state;
      }
      const exerciseId = state.exerciseOrder[state.exerciseIndex] ?? "";
      const next: GuidedSessionState = { ...state };
      if (exerciseId) {
        next.setCountByExercise = {
          ...state.setCountByExercise,
          [exerciseId]: (state.setCountByExercise[exerciseId] ?? 0) + 1,
        };
      }
      if (event.setType === "probe") {
        next.probeDoneByExercise = { ...state.probeDoneByExercise, [exerciseId]: true };
      }
      if (event.setType === "working") {
        next.workingSetsDone = state.workingSetsDone + 1;
      }
      if (event.restSeconds && event.restSeconds > 0) {
        next.pendingRestEndsAt = Date.now() + event.restSeconds * 1000;
      }
      return next;
    }
    case "HOW": {
      if (state.status !== "active") {
        return state;
      }
      if (event.result === "pain") {
        const painFlaggedExercises = state.painFlaggedExercises + 1;
        if (painFlaggedExercises >= 2) {
          return { ...state, painFlaggedExercises, status: "stopped_symptom" };
        }
        return { ...state, painFlaggedExercises };
      }
      return state;
    }
    case "SKIP_FOR_NOW": {
      if (state.status !== "active" || state.exerciseOrder.length <= 1) {
        return state;
      }
      const order = [...state.exerciseOrder];
      const [current] = order.splice(state.exerciseIndex, 1);
      if (!current) {
        return state;
      }
      order.push(current);
      return {
        ...state,
        exerciseOrder: order,
        exerciseIndex: Math.min(state.exerciseIndex, order.length - 1),
      };
    }
    case "SUBSTITUTE": {
      if (state.status !== "active") {
        return state;
      }
      const order = state.exerciseOrder.map((id) =>
        id === event.fromExerciseId ? event.toExerciseId : id,
      );
      return {
        ...state,
        exerciseOrder: order,
        substitutionCount: state.substitutionCount + 1,
      };
    }
    case "PAIN_SECOND_EXERCISE":
    case "STOP_SYMPTOM":
      return state.status === "active" ? { ...state, status: "stopped_symptom" } : state;
    case "FINISH":
      return state.status === "active" ? { ...state, status: "finished" } : state;
    case "REST_ACK":
      return { ...state, pendingRestEndsAt: null };
    case "ADVANCE_EXERCISE": {
      if (state.status !== "active" || state.exerciseIndex >= state.exerciseOrder.length - 1) {
        return state;
      }
      return { ...state, exerciseIndex: state.exerciseIndex + 1 };
    }
    case "RESTORE":
      return {
        ...initialSessionState(),
        ...event.snapshot,
        setCountByExercise: event.snapshot.setCountByExercise ?? {},
        substitutionCount: event.snapshot.substitutionCount ?? 0,
      };
    default:
      return state;
  }
};