// Utils
import { computeDayKinds } from "@/plan/dayKinds";
import { weekdayBefore } from "@/plan/dates";
import { fillExercises } from "@/plan/fillSession";
import { bundledPlanTemplates, type PlanTemplates } from "@/plan/templates";

// Types
import type {
  GeneratePlanInputs,
  PlanSession,
  PlanWeek,
  RecurringPlanInput,
  SessionKind,
  TrainingPlanV0,
} from "@/plan/types";

const FULL_BODY_KEYS = [
  "plan.session.fullBodyA",
  "plan.session.fullBodyB",
  "plan.session.fullBodyC",
] as const;

const KIND_ORDER: Record<SessionKind, number> = {
  strength: 0,
  deload: 0,
  complementary: 1,
  recovery: 1,
  cardio: 2,
  recurring_block: 3,
};

const lightPlan = (inputs: GeneratePlanInputs, templates: PlanTemplates): TrainingPlanV0 => {
  const light = templates.light_activity;
  return {
    schema: "training_plan.v0",
    template_version: templates.version,
    generator_version: templates.generator_version,
    plan_name_key: light.plan_name_key,
    why_key: light.why_key,
    phase_key: templates.phase_by_goal[inputs.goal],
    goal: inputs.goal,
    training_status: inputs.training_status,
    days_per_week: inputs.days_per_week,
    session_minutes: inputs.session_minutes,
    equipment: inputs.equipment,
    mesocycle_weeks: templates.mesocycle_weeks_by_status[inputs.training_status],
    screening: { status: inputs.effective_screening_status },
    walk_level: undefined,
    day_kinds: null,
    weeks: [
      {
        week_index: 1,
        is_deload: false,
        sessions: [
          {
            day_index: 1,
            weekday: 1,
            kind: "recovery",
            name_key: light.session_name_key,
            planned_minutes: light.minutes,
            recurring_activity_kind: null,
            exercises: [],
          },
        ],
      },
    ],
  };
};

const hardActivityWeekdays = (activities: RecurringPlanInput[], hardEffort: string): Set<number> => {
  const days = new Set<number>();
  for (const activity of activities) {
    if (activity.effort !== hardEffort) {
      continue;
    }
    for (const weekday of activity.weekdays) {
      days.add(weekday);
    }
  }
  return days;
};

const resolveNameKey = (
  nameKey: string,
  weekday: number,
  blockedDays: Set<number>,
  templates: PlanTemplates,
): { nameKey: string; dropMovements: string[] } => {
  if (!blockedDays.has(weekday)) {
    return { nameKey, dropMovements: [] };
  }
  const rules = templates.recurring_rules;
  if (rules.hard_lower_session_name_keys.includes(nameKey)) {
    return { nameKey: rules.swap_to_session_name_key, dropMovements: [] };
  }
  if ((FULL_BODY_KEYS as readonly string[]).includes(nameKey)) {
    return { nameKey, dropMovements: rules.hard_lower_movements };
  }
  return { nameKey, dropMovements: [] };
};

const withDayIndex = (sessions: PlanSession[]): PlanSession[] => {
  const sorted = [...sessions].sort((left, right) => {
    if (left.weekday !== right.weekday) {
      return left.weekday - right.weekday;
    }
    return KIND_ORDER[left.kind] - KIND_ORDER[right.kind];
  });
  return sorted.map((session, index) => ({ ...session, day_index: index + 1 }));
};

const recurringSessions = (activities: RecurringPlanInput[]): PlanSession[] => {
  const sessions: PlanSession[] = [];
  for (const activity of activities) {
    for (const weekday of activity.weekdays) {
      sessions.push({
        day_index: 0,
        weekday,
        kind: "recurring_block",
        name_key: `plan.recurring.${activity.kind}`,
        planned_minutes: activity.minutes,
        recurring_activity_kind: activity.kind,
        exercises: [],
      });
    }
  }
  return sessions;
};

const buildWeek = (
  weekIndex: number,
  isDeload: boolean,
  inputs: GeneratePlanInputs,
  templates: PlanTemplates,
  blockedDays: Set<number>,
): PlanWeek => {
  const split = templates.split_by_days[String(inputs.days_per_week)];
  const nameKeys = split?.sessions.map((item) => item.session_name_key) ?? [];
  const usedIds = new Set<string>();
  const hasRecurring = inputs.recurring_activities.length > 0;
  const strength: PlanSession[] = inputs.training_weekdays.map((weekday, index) => {
    const rawName = nameKeys[index % nameKeys.length] ?? "plan.session.fullBodyA";
    const resolved = resolveNameKey(rawName, weekday, blockedDays, templates);
    const kind: SessionKind = isDeload ? "deload" : "strength";
    return {
      day_index: 0,
      weekday,
      kind,
      name_key: resolved.nameKey,
      planned_minutes: inputs.session_minutes,
      recurring_activity_kind: null,
      exercises: fillExercises({
        nameKey: resolved.nameKey,
        templates,
        equipment: inputs.equipment,
        goal: inputs.goal,
        status: inputs.training_status,
        sessionMinutes: inputs.session_minutes,
        hasRecurring,
        dropMovements: resolved.dropMovements,
        usedIds,
        isDeload,
      }),
    };
  });

  return {
    week_index: weekIndex,
    is_deload: isDeload,
    sessions: withDayIndex([...strength, ...recurringSessions(inputs.recurring_activities)]),
  };
};

export const generatePlan = (
  inputs: GeneratePlanInputs,
  templates: PlanTemplates = bundledPlanTemplates,
): TrainingPlanV0 => {
  if (inputs.effective_screening_status !== "cleared") {
    return lightPlan(inputs, templates);
  }

  const split = templates.split_by_days[String(inputs.days_per_week)];
  const mesocycleWeeks = templates.mesocycle_weeks_by_status[inputs.training_status];
  const blockedDays = new Set(
    [...hardActivityWeekdays(inputs.recurring_activities, templates.recurring_rules.hard_effort)].map(
      weekdayBefore,
    ),
  );
  const weeks: PlanWeek[] = [];
  for (let weekIndex = 1; weekIndex <= mesocycleWeeks; weekIndex += 1) {
    weeks.push(buildWeek(weekIndex, weekIndex === mesocycleWeeks, inputs, templates, blockedDays));
  }

  const strengthDays = inputs.days_per_week as 2 | 3 | 4;
  const dayKinds =
    templates.version === "plan_templates.v2"
      ? computeDayKinds(inputs.training_weekdays, strengthDays)
      : null;

  return {
    schema: "training_plan.v0",
    template_version: templates.version,
    generator_version: templates.generator_version,
    plan_name_key: split?.plan_name_key ?? "plan.name.fullBody",
    why_key: split?.why_key ?? "plan.why.twicePerMuscle",
    phase_key: templates.phase_by_goal[inputs.goal],
    goal: inputs.goal,
    training_status: inputs.training_status,
    days_per_week: inputs.days_per_week,
    session_minutes: inputs.session_minutes,
    equipment: inputs.equipment,
    mesocycle_weeks: mesocycleWeeks,
    screening: { status: inputs.effective_screening_status },
    weeks,
    walk_level: templates.version === "plan_templates.v2" ? 2 : undefined,
    day_kinds: dayKinds,
  };
};
