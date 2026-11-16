// Utils
import { todayIsoDate } from "@/db/database";
import { canonicalJson, hashValueAsync } from "@/plan/canonical";
import { endsOn, isoMondayOf, isoWeekday, scheduledOn } from "@/plan/dates";
import { generatePlan } from "@/plan/generatePlan";
import { getActivePlan, insertTrainingPlan, supersedeActivePlans } from "@/repositories/planRepository";
import { insertPlanSession } from "@/repositories/planSessionRepository";
import { getActiveUser } from "@/repositories/userRepository";
import { trackEvent } from "@/analytics/events";

// Types
import type { GeneratePlanInputs, PlanExercise, TrainingPlanV0 } from "@/plan/types";
import type { LocalPlanSession } from "@/domain/types";

const inputsForHash = (inputs: GeneratePlanInputs): Omit<GeneratePlanInputs, "starts_on"> => ({
  goal: inputs.goal,
  training_status: inputs.training_status,
  days_per_week: inputs.days_per_week,
  session_minutes: inputs.session_minutes,
  equipment: inputs.equipment,
  training_weekdays: inputs.training_weekdays,
  recurring_activities: inputs.recurring_activities,
  effective_screening_status: inputs.effective_screening_status,
});

export const parseSessionExercises = (raw: string): PlanExercise[] => {
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as PlanExercise[]) : [];
  } catch {
    return [];
  }
};

export const persistGeneratedPlan = async (
  userId: string,
  inputs: GeneratePlanInputs,
  plan: TrainingPlanV0,
): Promise<{ planClientId: string } | null> => {
  if (inputs.effective_screening_status !== "cleared") {
    return null;
  }
  const startsOn = isoMondayOf(inputs.starts_on ?? todayIsoDate());
  const inputsSnapshot = canonicalJson(inputsForHash(inputs));
  const [inputsHash, outputHash] = await Promise.all([
    hashValueAsync(inputsForHash(inputs)),
    hashValueAsync(plan),
  ]);
  const current = await getActivePlan(userId);
  await supersedeActivePlans(userId);
  const stored = await insertTrainingPlan(userId, {
    version: (current?.version ?? 0) + 1,
    status: "active",
    templateVersion: plan.template_version,
    generatorVersion: plan.generator_version,
    inputsSnapshot,
    inputsHash,
    outputHash,
    mesocycleWeeks: plan.mesocycle_weeks,
    startsOn,
    endsOn: endsOn(startsOn, plan.mesocycle_weeks),
    walkLevel: plan.walk_level ?? 2,
    dayKindsJson: plan.day_kinds ? JSON.stringify(plan.day_kinds) : null,
  });

  for (const week of plan.weeks) {
    for (const session of week.sessions) {
      const recurring = inputs.recurring_activities.find(
        (item) => item.kind === session.recurring_activity_kind,
      );
      await insertPlanSession(userId, {
        planId: stored.id,
        weekIndex: week.week_index,
        dayIndex: session.day_index,
        weekday: session.weekday,
        scheduledOn: scheduledOn(startsOn, week.week_index, session.weekday),
        kind: session.kind,
        nameKey: session.name_key,
        plannedMinutes: session.planned_minutes,
        exercises: canonicalJson(session.exercises),
        recurringActivityId: recurring?.client_id ?? null,
      });
    }
  }

  const active = await getActiveUser();
  if (active?.onboardingVariant !== "v3") {
    trackEvent("plan_generated");
  }
  return { planClientId: stored.clientId };
};

export const generateAndPersistPlan = async (
  userId: string,
  inputs: GeneratePlanInputs,
): Promise<TrainingPlanV0> => {
  const plan = generatePlan(inputs);
  await persistGeneratedPlan(userId, inputs, plan);
  return plan;
};

export const nextFreeDay = (
  occupied: string[],
  fromExclusive: string,
  horizonDays = 14,
): string | null => {
  const taken = new Set(occupied);
  for (let offset = 1; offset <= horizonDays; offset += 1) {
    const [year, month, day] = fromExclusive.split("-").map(Number);
    const date = new Date(year ?? 0, (month ?? 1) - 1, (day ?? 1) + offset);
    const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    if (!taken.has(iso)) {
      return iso;
    }
  }
  return null;
};

export const weekdayOf = (isoDate: string): number => isoWeekday(isoDate);

export type { LocalPlanSession };
