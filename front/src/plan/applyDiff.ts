/** Twin of `back/app/modules/proposals/domain/apply_diff.py`. */

// Utils
import { roundHalfUp } from "@/plan/dates";

// Types
import type { PlanExercise, PlanSession, TrainingPlanV0 } from "@/plan/types";
import type {
  ApplyDiffResult,
  ProposalDiffDocument,
  ProposalDiffOp,
  ValidateDiffResult,
} from "@/plan/proposalTypes";

const ALLOWED_OPS = new Set([
  "add_sets",
  "remove_sets",
  "swap_exercise",
  "deload_week",
  "move_session",
  "change_days",
  "change_equipment",
  "new_mesocycle",
  "set_walk_level",
]);

const clonePlan = (plan: TrainingPlanV0): TrainingPlanV0 =>
  JSON.parse(JSON.stringify(plan)) as TrainingPlanV0;

const findSession = (plan: TrainingPlanV0, dayIndex: number): PlanSession | null => {
  for (const week of plan.weeks) {
    const session = week.sessions.find((item) => item.day_index === dayIndex);
    if (session) {
      return session;
    }
  }
  return null;
};

const findExercise = (session: PlanSession, exerciseId: string): PlanExercise | null =>
  session.exercises.find((item) => item.id === exerciseId) ?? null;

const validateOp = (op: ProposalDiffOp): ValidateDiffResult => {
  if (!ALLOWED_OPS.has(op.op)) {
    return { valid: false, code: "unknown_op" };
  }
  if (op.op === "set_walk_level") {
    return { valid: false, code: "op_not_implemented" };
  }
  if (op.op === "change_days") {
    if (op.days_per_week < 2 || op.days_per_week > 4 || op.weekdays.length !== op.days_per_week) {
      return { valid: false, code: "invalid_weekdays" };
    }
    if (op.session_minutes != null && ![30, 45, 60, 75].includes(op.session_minutes)) {
      return { valid: false, code: "invalid_session_minutes" };
    }
    return { valid: true };
  }
  if (op.op === "change_equipment") {
    if (!op.inventory_hash || (op.place !== "gym" && op.place !== "home")) {
      return { valid: false, code: "invalid_place" };
    }
    return { valid: true };
  }
  if (op.op === "new_mesocycle") {
    if (op.mesocycle_index < 1 || op.adjustments.length > 8) {
      return { valid: false, code: "invalid_adjustments" };
    }
    return { valid: true };
  }
  if (op.op === "add_sets" || op.op === "remove_sets") {
    if (op.sets < 1 || op.sets > 3) {
      return { valid: false, code: "sets_out_of_range" };
    }
    if (op.session_day_index < 1) {
      return { valid: false, code: "invalid_session_day_index" };
    }
    return { valid: true };
  }
  if (op.op === "swap_exercise") {
    if (!op.exercise_id || !op.replacement_exercise_id) {
      return { valid: false, code: "invalid_swap" };
    }
    return { valid: true };
  }
  if (op.op === "deload_week") {
    if (op.volume_factor <= 0 || op.volume_factor > 1 || op.rir_min < 0) {
      return { valid: false, code: "invalid_deload" };
    }
    return { valid: true };
  }
  if (op.op === "move_session") {
    if (op.target_weekday < 1 || op.target_weekday > 7) {
      return { valid: false, code: "invalid_weekday" };
    }
    return { valid: true };
  }
  return { valid: true };
};

export const validateDiffDocument = (document: unknown): ValidateDiffResult => {
  if (!document || typeof document !== "object") {
    return { valid: false, code: "invalid_document" };
  }
  const record = document as Record<string, unknown>;
  const keys = Object.keys(record);
  if (keys.some((key) => key !== "schema_version" && key !== "ops")) {
    return { valid: false, code: "extra_top_level_key" };
  }
  if (record.schema_version !== "diff.schema.v1") {
    return { valid: false, code: "invalid_schema_version" };
  }
  if (!Array.isArray(record.ops)) {
    return { valid: false, code: "invalid_ops" };
  }
  for (const item of record.ops) {
    if (!item || typeof item !== "object") {
      return { valid: false, code: "invalid_op" };
    }
    const op = item as ProposalDiffOp;
    const result = validateOp(op);
    if (!result.valid) {
      return result;
    }
  }
  return { valid: true };
};

const applyOp = (plan: TrainingPlanV0, op: ProposalDiffOp): ApplyDiffResult => {
  if (op.op === "add_sets" || op.op === "remove_sets" || op.op === "swap_exercise") {
    const session = findSession(plan, op.session_day_index);
    if (!session) {
      return { ok: false, code: "session_not_found" };
    }
    const exercise = findExercise(session, op.exercise_id);
    if (!exercise) {
      return { ok: false, code: "exercise_not_found" };
    }
    if (op.op === "add_sets") {
      exercise.sets += op.sets;
      return { ok: true, plan };
    }
    if (op.op === "remove_sets") {
      exercise.sets = Math.max(1, exercise.sets - op.sets);
      return { ok: true, plan };
    }
    exercise.id = op.replacement_exercise_id;
    return { ok: true, plan };
  }

  if (op.op === "deload_week") {
    for (const week of plan.weeks) {
      week.is_deload = true;
      for (const session of week.sessions) {
        if (session.kind !== "strength") {
          continue;
        }
        for (const exercise of session.exercises) {
          exercise.sets = Math.max(1, roundHalfUp(exercise.sets * op.volume_factor));
          exercise.rir_min = Math.max(exercise.rir_min, op.rir_min);
          exercise.rir_max = Math.max(exercise.rir_max, op.rir_min);
        }
      }
    }
    return { ok: true, plan };
  }

  if (op.op === "move_session") {
    const session = findSession(plan, op.session_day_index);
    if (!session) {
      return { ok: false, code: "session_not_found" };
    }
    session.weekday = op.target_weekday;
    return { ok: true, plan };
  }

  if (op.op === "change_days") {
    plan.days_per_week = op.days_per_week;
    if (op.session_minutes != null) {
      plan.session_minutes = op.session_minutes;
    }
    return { ok: true, plan };
  }
  if (op.op === "change_equipment" || op.op === "new_mesocycle") {
    return { ok: true, plan };
  }

  return { ok: false, code: "unknown_op" };
};

export const applyDiff = (plan: TrainingPlanV0, document: ProposalDiffDocument): ApplyDiffResult => {
  const validation = validateDiffDocument(document);
  if (!validation.valid) {
    return { ok: false, code: validation.code };
  }
  let next = clonePlan(plan);
  for (const op of document.ops) {
    const result = applyOp(next, op);
    if (!result.ok) {
      return result;
    }
    next = result.plan;
  }
  return { ok: true, plan: next };
};
