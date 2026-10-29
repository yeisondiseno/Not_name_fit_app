// Types
import type { EquipmentAccess, TrainingExperience, UserGoal } from "@/domain/types";
import type { TrainingPlanV0 } from "@/plan/types";

import bundled from "../../assets/rulesets/plan/plan_templates.v1.json";

export type PlanWeekRow = {
  weekday: number;
  sessionNameKey: string;
  minutes: number;
};

export type PlanSummary = {
  planNameKey: string;
  daysPerWeek: number;
  mesocycleWeeks: number;
  phaseKey: string;
  week: PlanWeekRow[];
  whyKey: string;
  assumptionKeys: string[];
};

type SplitTemplate = {
  plan_name_key: string;
  why_key: string;
  sessions: { session_name_key: string }[];
};

type PlanTemplates = {
  version: string;
  mesocycle_weeks_by_status: Record<TrainingExperience, number>;
  default_weekdays_by_days: Record<string, number[]>;
  split_by_days: Record<string, SplitTemplate>;
  phase_by_goal: Record<UserGoal, string>;
  light_activity: {
    plan_name_key: string;
    why_key: string;
    session_name_key: string;
    minutes: number;
  };
};

const templates = bundled as PlanTemplates;

export const mesocycleWeeksFor = (status: TrainingExperience): number =>
  templates.mesocycle_weeks_by_status[status];

export const defaultWeekdaysFor = (daysPerWeek: number): number[] =>
  [...(templates.default_weekdays_by_days[String(daysPerWeek)] ?? [])];

export const splitForDays = (daysPerWeek: number): SplitTemplate | undefined =>
  templates.split_by_days[String(daysPerWeek)];

const assumptionKeysFor = (
  equipment: EquipmentAccess | null,
  limited: boolean,
): string[] => {
  const equipmentKey = {
    full_gym: "plan.assumption.gym",
    home_dumbbells: "plan.assumption.home",
    bodyweight: "plan.assumption.bodyweight",
  } as const satisfies Record<EquipmentAccess, string>;
  const keys: string[] = [];
  if (equipment) {
    keys.push(equipmentKey[equipment]);
  }
  keys.push(limited ? "plan.assumption.lightOnly" : "plan.assumption.noInjuries");
  return keys;
};

export const buildPlanSummary = (input: {
  goal: UserGoal | null;
  experience: TrainingExperience | null;
  daysPerWeek: number;
  sessionMinutes: number;
  equipment: EquipmentAccess | null;
  weekdays: number[];
  limited: boolean;
}): PlanSummary => {
  const experience = input.experience ?? "novice";
  const mesocycleWeeks = mesocycleWeeksFor(experience);
  const phaseKey = input.goal
    ? templates.phase_by_goal[input.goal]
    : "plan.phase.health";

  if (input.limited) {
    const light = templates.light_activity;
    return {
      planNameKey: light.plan_name_key,
      daysPerWeek: input.daysPerWeek,
      mesocycleWeeks,
      phaseKey,
      week: [
        {
          weekday: 0,
          sessionNameKey: light.session_name_key,
          minutes: light.minutes,
        },
      ],
      whyKey: light.why_key,
      assumptionKeys: assumptionKeysFor(input.equipment, true),
    };
  }

  const split = splitForDays(input.daysPerWeek);
  const weekdays = input.weekdays.length > 0 ? input.weekdays : defaultWeekdaysFor(input.daysPerWeek);
  const sessions = split?.sessions ?? [];
  return {
    planNameKey: split?.plan_name_key ?? "plan.name.fullBody",
    daysPerWeek: input.daysPerWeek,
    mesocycleWeeks,
    phaseKey,
    week: weekdays.map((weekday, index) => ({
      weekday,
      sessionNameKey: sessions[index]?.session_name_key ?? "plan.session.fullBodyA",
      minutes: input.sessionMinutes,
    })),
    whyKey: split?.why_key ?? "plan.why.twicePerMuscle",
    assumptionKeys: assumptionKeysFor(input.equipment, false),
  };
};

export const summaryFromGeneratedPlan = (
  plan: TrainingPlanV0,
  equipment: EquipmentAccess | null,
  limited: boolean,
): PlanSummary => {
  const week1 = plan.weeks[0]?.sessions ?? [];
  const lightOnly = limited || week1.every((session) => session.kind === "recovery");
  return {
    planNameKey: plan.plan_name_key,
    daysPerWeek: plan.days_per_week,
    mesocycleWeeks: plan.mesocycle_weeks,
    phaseKey: plan.phase_key,
    week: week1.map((session) => ({
      weekday: lightOnly ? 0 : session.weekday,
      sessionNameKey: session.name_key,
      minutes: session.planned_minutes,
    })),
    whyKey: plan.why_key,
    assumptionKeys: assumptionKeysFor(equipment, limited),
  };
};
