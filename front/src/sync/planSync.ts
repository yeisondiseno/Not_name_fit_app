// Utils
import { canonicalJson } from "@/plan/canonical";
import { getAllExerciseLogs, upsertExerciseLogByClientId } from "@/repositories/exerciseLogRepository";
import {
  getAllTrainingPlans,
  supersedeActivePlans,
  upsertTrainingPlanByClientId,
} from "@/repositories/planRepository";
import {
  getAllPlanSessions,
  upsertPlanSessionByClientId,
} from "@/repositories/planSessionRepository";
import { getActivePlan } from "@/repositories/planRepository";
import { getAllWorkoutLogs, upsertWorkoutLogByClientId } from "@/repositories/workoutRepository";

// Types
import type {
  LocalExerciseLog,
  SessionKind,
  SessionOutcome,
  SetStateV3,
  SetTypeV3,
  WorkoutLog,
  WorkoutSource,
  WorkoutType,
} from "@/domain/types";

type PullRecord = Record<string, unknown>;

const str = (value: unknown): string => String(value);
const num = (value: unknown): number => Number(value);
const optionalStr = (value: unknown): string | null =>
  value === null || value === undefined || value === "" ? null : String(value);

const snapshotText = (value: unknown): string => {
  if (typeof value === "string") {
    return value;
  }
  return canonicalJson(value ?? {});
};

const exercisesText = (value: unknown): string => {
  if (typeof value === "string") {
    return value;
  }
  return canonicalJson(value ?? []);
};

export const collectPlanPush = async (userId: string) => {
  const [plans, sessions, workouts, exercises] = await Promise.all([
    getAllTrainingPlans(userId),
    getAllPlanSessions(userId),
    getAllWorkoutLogs(userId),
    getAllExerciseLogs(userId),
  ]);
  const planIdToClient = Object.fromEntries(plans.map((plan) => [plan.id, plan.clientId]));

  return {
    training_plans: plans.map((row) => ({
      client_id: row.clientId,
      version: row.version,
      status: row.status,
      template_version: row.templateVersion,
      generator_version: row.generatorVersion,
      inputs_snapshot: (() => {
        try {
          return JSON.parse(row.inputsSnapshot) as unknown;
        } catch {
          return {};
        }
      })(),
      inputs_hash: row.inputsHash,
      output_hash: row.outputHash,
      mesocycle_weeks: row.mesocycleWeeks,
      walk_level: row.walkLevel,
      day_kinds: row.dayKindsJson ? (JSON.parse(row.dayKindsJson) as unknown) : null,
      starts_on: row.startsOn,
      ends_on: row.endsOn,
      updated_at: row.updatedAt,
      deleted_at: row.deletedAt,
    })),
    plan_sessions: sessions.map((row) => ({
      client_id: row.clientId,
      plan_client_id: planIdToClient[row.planId] ?? row.planId,
      week_index: row.weekIndex,
      day_index: row.dayIndex,
      weekday: row.weekday,
      scheduled_on: row.scheduledOn,
      kind: row.kind,
      name_key: row.nameKey,
      planned_minutes: row.plannedMinutes,
      exercises: (() => {
        try {
          return JSON.parse(row.exercises) as unknown;
        } catch {
          return [];
        }
      })(),
      recurring_activity_id: row.recurringActivityId,
      priority: row.priority,
      moved_from: row.movedFrom,
      updated_at: row.updatedAt,
      deleted_at: row.deletedAt,
    })),
    workout_logs: workouts.map((row) => {
      const payload: Record<string, unknown> = {
        client_id: row.clientId,
        date: row.date,
        type: row.type === "mixed" ? "sport" : row.type,
        duration_min: row.durationMin,
        rpe: row.rpe,
        plan_session_client_id: row.planSessionClientId,
        outcome: row.outcome,
        band_applied: row.bandApplied,
        source: row.source,
        updated_at: row.updatedAt,
        deleted_at: row.deletedAt,
      };
      if (row.sessionType) {
        payload.session_type = row.sessionType;
      }
      if (row.place) {
        payload.place = row.place;
      }
      if (row.setsDone != null) {
        payload.sets_done = row.setsDone;
      }
      if (row.setsPlanned != null) {
        payload.sets_planned = row.setsPlanned;
      }
      if (row.substitutionCount > 0) {
        payload.substitution_count = row.substitutionCount;
      }
      return payload;
    }),
    exercise_logs: exercises.map((row) => {
      const legacy = {
        client_id: row.clientId,
        workout_log_client_id: row.workoutLogClientId,
        exercise_id: row.exerciseId,
        set_index: row.setIndex,
        load_kg: row.loadKg,
        reps: row.reps,
        rir: row.rir,
        updated_at: row.updatedAt,
        deleted_at: row.deletedAt,
      };
      if (!row.setType && !row.setState) {
        return legacy;
      }
      return {
        ...legacy,
        payload_version: 2,
        exercise_order: row.exerciseOrder,
        set_type: row.setType,
        state: row.setState,
        load_kind: row.loadKind,
        load_value: row.loadValue,
        load_unit: row.loadUnit,
        band_level: row.bandLevel,
        seconds: row.seconds,
        pain_flag: row.painFlag,
        pain_area_client_id: row.painAreaClientId,
        rest_seconds: row.restSeconds,
        substituted_for_exercise_id: row.substitutedForExerciseId,
        substitution_reason: row.substitutionReason,
      };
    }),
  };
};

export const applyPlanPull = async (userId: string, payload: Record<string, unknown>): Promise<void> => {
  const plans = (payload.training_plans as PullRecord[]) ?? [];
  const incomingActive = plans.find(
    (record) => record.status === "active" && !record.deleted_at,
  );
  if (incomingActive) {
    const local = await getActivePlan(userId);
    if (local && local.clientId !== str(incomingActive.client_id)) {
      await supersedeActivePlans(userId);
    }
  }

  const clientToLocalPlanId: Record<string, string> = {};
  for (const record of plans) {
    await upsertTrainingPlanByClientId(userId, {
      clientId: str(record.client_id),
      version: num(record.version),
      status: record.status === "superseded" ? "superseded" : "active",
      templateVersion: str(record.template_version),
      generatorVersion: str(record.generator_version),
      inputsSnapshot: snapshotText(record.inputs_snapshot),
      inputsHash: str(record.inputs_hash),
      outputHash: str(record.output_hash),
      mesocycleWeeks: num(record.mesocycle_weeks),
      walkLevel:
        record.walk_level === undefined || record.walk_level === null
          ? undefined
          : (num(record.walk_level) as 1 | 2 | 3),
      dayKindsJson:
        record.day_kinds === undefined
          ? undefined
          : record.day_kinds === null
            ? null
            : JSON.stringify(record.day_kinds),
      startsOn: str(record.starts_on),
      endsOn: str(record.ends_on),
      updatedAt: str(record.updated_at),
      deletedAt: optionalStr(record.deleted_at),
    });
  }
  const stored = await getAllTrainingPlans(userId);
  for (const plan of stored) {
    clientToLocalPlanId[plan.clientId] = plan.id;
  }

  const sessions = (payload.plan_sessions as PullRecord[]) ?? [];
  for (const record of sessions) {
    const planClientId = str(record.plan_client_id ?? record.plan_id);
    const planId = clientToLocalPlanId[planClientId];
    if (!planId) {
      continue;
    }
    await upsertPlanSessionByClientId(userId, {
      planId,
      clientId: str(record.client_id),
      weekIndex: num(record.week_index),
      dayIndex: num(record.day_index),
      weekday: num(record.weekday),
      scheduledOn: str(record.scheduled_on),
      kind: str(record.kind) as SessionKind,
      nameKey: str(record.name_key),
      plannedMinutes: num(record.planned_minutes),
      exercises: exercisesText(record.exercises),
      recurringActivityId: optionalStr(record.recurring_activity_id),
      priority: Boolean(record.priority),
      movedFrom: optionalStr(record.moved_from),
      updatedAt: str(record.updated_at),
      deletedAt: optionalStr(record.deleted_at),
    });
  }

  const workouts = (payload.workout_logs as PullRecord[]) ?? [];
  for (const record of workouts) {
    const typeRaw = record.type === "sport" ? "mixed" : str(record.type);
    await upsertWorkoutLogByClientId(userId, str(record.client_id), {
      date: str(record.date),
      type: typeRaw as WorkoutType,
      durationMin: num(record.duration_min),
      rpe: num(record.rpe),
      planSessionClientId: optionalStr(record.plan_session_client_id),
      outcome: optionalStr(record.outcome) as SessionOutcome | null,
      sessionType: optionalStr(record.session_type) as WorkoutLog["sessionType"],
      place: optionalStr(record.place) as WorkoutLog["place"],
      setsDone: record.sets_done === undefined || record.sets_done === null ? undefined : num(record.sets_done),
      setsPlanned:
        record.sets_planned === undefined || record.sets_planned === null
          ? undefined
          : num(record.sets_planned),
      substitutionCount:
        record.substitution_count === undefined || record.substitution_count === null
          ? undefined
          : num(record.substitution_count),
      bandApplied: optionalStr(record.band_applied) as "green" | "yellow" | "red" | null,
      source: (optionalStr(record.source) as WorkoutSource | null) ?? "free",
      clientId: str(record.client_id),
    });
  }

  const exercises = (payload.exercise_logs as PullRecord[]) ?? [];
  for (const record of exercises) {
    await upsertExerciseLogByClientId(userId, {
      clientId: str(record.client_id),
      workoutLogClientId: str(record.workout_log_client_id),
      exerciseId: str(record.exercise_id),
      setIndex: num(record.set_index),
      loadKg: record.load_kg === null || record.load_kg === undefined ? null : num(record.load_kg),
      reps: record.reps === null || record.reps === undefined ? null : num(record.reps),
      rir: record.rir === null || record.rir === undefined ? null : num(record.rir),
      exerciseOrder:
        record.exercise_order === undefined || record.exercise_order === null
          ? null
          : num(record.exercise_order),
      setType: optionalStr(record.set_type) as SetTypeV3 | null,
      setState: (optionalStr(record.state) ?? optionalStr(record.set_state)) as SetStateV3 | null,
      loadKind: optionalStr(record.load_kind) as LocalExerciseLog["loadKind"],
      loadValue:
        record.load_value === undefined || record.load_value === null ? null : num(record.load_value),
      loadUnit: optionalStr(record.load_unit),
      bandLevel: optionalStr(record.band_level),
      seconds: record.seconds === undefined || record.seconds === null ? null : num(record.seconds),
      painFlag: Boolean(record.pain_flag),
      painAreaClientId: optionalStr(record.pain_area_client_id),
      restSeconds:
        record.rest_seconds === undefined || record.rest_seconds === null
          ? null
          : num(record.rest_seconds),
      substitutedForExerciseId: optionalStr(record.substituted_for_exercise_id),
      substitutionReason: optionalStr(record.substitution_reason),
      updatedAt: str(record.updated_at),
      deletedAt: optionalStr(record.deleted_at),
    });
  }
};
