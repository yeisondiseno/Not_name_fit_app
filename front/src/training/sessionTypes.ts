/** Guided session state machine (TRD §9.10, app-flow §6.3). */

export type SessionFlowStatus = "idle" | "active" | "finished" | "stopped_symptom";

export type SetHowResult = "done" | "cant" | "pain" | "equipment";

export type GuidedSessionState = {
  status: SessionFlowStatus;
  planSessionClientId: string;
  workoutLogClientId: string;
  logicalDate: string;
  sessionType: "normal" | "deload" | "yellow" | "red" | "minimal" | "limited";
  exerciseOrder: string[];
  exerciseIndex: number;
  probeDoneByExercise: Record<string, boolean>;
  workingSetsPlanned: number;
  workingSetsDone: number;
  painFlaggedExercises: number;
  pendingRestEndsAt: number | null;
  /** Total sets logged (approach + probe + working) per exercise id. */
  setCountByExercise: Record<string, number>;
  substitutionCount: number;
};

export type SessionEvent =
  | {
      type: "START";
      planSessionClientId: string;
      workoutLogClientId: string;
      logicalDate: string;
      exerciseIds: string[];
      workingSetsPlanned: number;
      sessionType?: GuidedSessionState["sessionType"];
    }
  | { type: "LOG_SET"; setType: "approach" | "probe" | "working"; restSeconds?: number }
  | { type: "HOW"; result: SetHowResult }
  | { type: "SUBSTITUTE"; fromExerciseId: string; toExerciseId: string }
  | { type: "SKIP_FOR_NOW" }
  | { type: "PAIN_SECOND_EXERCISE" }
  | { type: "STOP_SYMPTOM" }
  | { type: "FINISH" }
  | { type: "REST_ACK" }
  | { type: "ADVANCE_EXERCISE" }
  | { type: "RESTORE"; snapshot: GuidedSessionState };

export const initialSessionState = (): GuidedSessionState => ({
  status: "idle",
  planSessionClientId: "",
  workoutLogClientId: "",
  logicalDate: "",
  sessionType: "normal",
  exerciseOrder: [],
  exerciseIndex: 0,
  probeDoneByExercise: {},
  workingSetsPlanned: 0,
  workingSetsDone: 0,
  painFlaggedExercises: 0,
  pendingRestEndsAt: null,
  setCountByExercise: {},
  substitutionCount: 0,
});