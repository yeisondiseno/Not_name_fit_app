/** Twin of `back/app/modules/proposals/domain/safety.py` (`validateAppliedPlan`). */

// Types
import type { PlanTemplates } from "@/plan/templates";
import type { TrainingPlanV0 } from "@/plan/types";

export type ValidateAppliedPlanResult =
  | { valid: true }
  | { valid: false; code: string };

const catalogById = (templates: PlanTemplates): Map<string, Record<string, unknown>> => {
  const map = new Map<string, Record<string, unknown>>();
  for (const item of templates.exercise_catalog) {
    map.set(String(item.id), item as unknown as Record<string, unknown>);
  }
  return map;
};

export const weeklyMuscleFractionalSets = (
  plan: TrainingPlanV0,
  weekIndex: number,
  secondaryFraction: number,
): Record<string, number> => {
  const totals: Record<string, number> = {};
  const week = plan.weeks.find((item) => item.week_index === weekIndex);
  if (!week) {
    return totals;
  }
  for (const session of week.sessions) {
    if (!["strength", "deload", "recovery"].includes(session.kind)) {
      continue;
    }
    for (const exercise of session.exercises) {
      for (const muscle of exercise.muscles_primary) {
        totals[muscle] = (totals[muscle] ?? 0) + exercise.sets;
      }
      for (const muscle of exercise.muscles_secondary) {
        totals[muscle] = (totals[muscle] ?? 0) + exercise.sets * secondaryFraction;
      }
    }
  }
  return totals;
};

export const validateAppliedPlan = (
  baselinePlan: TrainingPlanV0,
  modifiedPlan: TrainingPlanV0,
  options: {
    equipment: string;
    sessionMinutes: number;
    painAreas: string[];
    templates: PlanTemplates;
  },
): ValidateAppliedPlanResult => {
  const rules = options.templates.proposal_validation;
  if (!rules) {
    return { valid: false, code: "invalid_templates" };
  }
  const secondaryFraction = rules.secondary_muscle_fraction;
  const maxSetsPerExercise = rules.max_sets_per_exercise;
  const maxMuscleIncrease = rules.max_fractional_sets_increase_per_muscle_per_week;
  const status = modifiedPlan.training_status ?? baselinePlan.training_status ?? "novice";
  const absoluteCap =
    rules.max_fractional_sets_per_muscle_per_week[status] ??
    rules.max_fractional_sets_per_muscle_per_week.novice;

  const catalog = catalogById(options.templates);
  const pain = new Set(options.painAreas);

  const weekIndices = modifiedPlan.weeks.map((week) => week.week_index);
  for (const weekIndex of weekIndices) {
    const before = weeklyMuscleFractionalSets(baselinePlan, weekIndex, secondaryFraction);
    const after = weeklyMuscleFractionalSets(modifiedPlan, weekIndex, secondaryFraction);
    const muscles = new Set([...Object.keys(before), ...Object.keys(after)]);
    for (const muscle of muscles) {
      const afterVal = after[muscle] ?? 0;
      const beforeVal = before[muscle] ?? 0;
      if (afterVal > absoluteCap + 1e-6) {
        return { valid: false, code: "muscle_volume_exceeds_max" };
      }
      if (afterVal > beforeVal + maxMuscleIncrease + 1e-6) {
        return { valid: false, code: "muscle_volume_exceeds_progression" };
      }
    }
  }

  for (const week of modifiedPlan.weeks) {
    for (const session of week.sessions) {
      if (session.planned_minutes > options.sessionMinutes) {
        return { valid: false, code: "session_minutes_exceeded" };
      }
      for (const exercise of session.exercises) {
        if (exercise.sets < 1 || exercise.sets > maxSetsPerExercise) {
          return { valid: false, code: "sets_out_of_range" };
        }
        if (exercise.rir_min < 0 || exercise.rir_max < exercise.rir_min) {
          return { valid: false, code: "invalid_rir" };
        }
        const item = catalog.get(exercise.id);
        if (!item) {
          return { valid: false, code: "exercise_not_in_catalog" };
        }
        const allowedEquipment = (item.equipment as string[] | undefined) ?? [];
        if (!allowedEquipment.includes(options.equipment)) {
          return { valid: false, code: "equipment_not_allowed" };
        }
        const loads = new Set((item.loads_area as string[] | undefined) ?? []);
        for (const area of pain) {
          if (loads.has(area)) {
            return { valid: false, code: "pain_area_conflict" };
          }
        }
      }
    }
  }

  return { valid: true };
};
