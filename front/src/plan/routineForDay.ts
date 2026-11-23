import rules from "../../assets/rulesets/plan/walk_levels.v1.json";

import type { DayKind, DayKindsMap } from "@/plan/dayKinds";
import { isoWeekday } from "@/plan/dates";
import type { WalkLevelInputs } from "@/plan/walkLevels";
import { evaluateWalkLevels } from "@/plan/walkLevels";
import type {
  ComplementaryLog,
  LocalPlanSession,
  LocalTrainingPlan,
  RestLog,
  ScreeningStatus,
  WalkLog,
  WorkoutLog,
} from "@/domain/types";
import type { FoodFlagsStub } from "@/food/foodFlagsStub";

export type RoutineItemKind =
  | "strength"
  | "complementary"
  | "walk"
  | "rest"
  | "light_activity";

export type RoutineItemStatus =
  | "pending"
  | "done"
  | "adjusted"
  | "partial"
  | "skipped"
  | "rested";

export type RoutineItem = {
  key: string;
  kind: RoutineItemKind;
  status: RoutineItemStatus;
  titleKey: string;
  supportingKey?: string;
  sessionClientId?: string;
  isPrimary: boolean;
  dayKind?: DayKind;
  shortWalk?: boolean;
};

export type RoutineForDayInput = {
  logicalDate: string;
  plan: LocalTrainingPlan | null;
  band: "green" | "yellow" | "red";
  confidence: "high" | "medium" | "low";
  screeningStatus: ScreeningStatus;
  accountLimited: boolean;
  foodFlags: FoodFlagsStub;
  todaySessions: LocalPlanSession[];
  logsBySession: Record<string, WorkoutLog>;
  walkLog: WalkLog | null;
  complementaryLog: ComplementaryLog | null;
  restLog: RestLog | null;
  walkDaysThisWeek: number;
};

export type RoutineForDayResult = {
  items: RoutineItem[];
  weeklyWalkDays: number;
  weeklyWalkGoal: number;
  showWeeklyWalkRow: boolean;
  dayClosed: boolean;
};

const STRENGTH_KINDS = new Set(["strength", "deload"]);

const sessionStatus = (log: WorkoutLog | undefined): RoutineItemStatus => {
  if (!log || !log.outcome) {
    return "pending";
  }
  if (log.outcome === "done" || log.outcome === "adjusted") {
    return log.outcome === "adjusted" ? "adjusted" : "done";
  }
  if (log.outcome === "skipped" || log.outcome === "replaced") {
    return "skipped";
  }
  return "pending";
};

const parseDayKinds = (raw: string | null): DayKindsMap | null => {
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as DayKindsMap;
  } catch {
    return null;
  }
};

const walkStatus = (log: WalkLog | null): RoutineItemStatus => {
  if (!log) {
    return "pending";
  }
  return log.state === "done" ? "done" : "skipped";
};

const complementaryStatus = (log: ComplementaryLog | null): RoutineItemStatus => {
  if (!log) {
    return "pending";
  }
  if (log.state === "done") {
    return "done";
  }
  if (log.state === "partial") {
    return "partial";
  }
  return "skipped";
};

const restStatus = (log: RestLog | null): RoutineItemStatus =>
  log && !log.deletedAt ? "rested" : "pending";

const strengthSession = (sessions: LocalPlanSession[]): LocalPlanSession | undefined =>
  sessions.find((session) => STRENGTH_KINDS.has(session.kind));

const markPrimary = (items: RoutineItem[]): RoutineItem[] => {
  const firstPending = items.findIndex((item) => item.status === "pending");
  return items.map((item, index) => ({
    ...item,
    isPrimary: index === firstPending,
  }));
};

const bandRestDay = (band: RoutineForDayInput["band"]): boolean => band === "red";

export const routineForDay = (input: RoutineForDayInput): RoutineForDayResult => {
  if (input.accountLimited || input.screeningStatus === "limited") {
    const items = markPrimary([
      {
        key: "light",
        kind: "light_activity",
        status: input.walkLog?.state === "done" ? "done" : "pending",
        titleKey: "routine.lightActivity",
        supportingKey: "routine.lightActivitySupporting",
        isPrimary: false,
      },
    ]);
    return {
      items,
      weeklyWalkDays: input.walkDaysThisWeek,
      weeklyWalkGoal: 0,
      showWeeklyWalkRow: false,
      dayClosed: items.every((item) => item.status !== "pending"),
    };
  }

  const dayKinds = input.plan ? parseDayKinds(input.plan.dayKindsJson) : null;
  const weekday = isoWeekday(input.logicalDate);
  const dayKind = dayKinds?.[String(weekday) as keyof DayKindsMap];

  const strength = strengthSession(input.todaySessions);
  const items: RoutineItem[] = [];

  const walkTargets = (() => {
    if (!input.plan) {
      return null;
    }
    const days = Number(
      (() => {
        try {
          const snap = JSON.parse(input.plan.inputsSnapshot) as { days_per_week?: number };
          return snap.days_per_week ?? 3;
        } catch {
          return 3;
        }
      })(),
    );
    const payload: WalkLevelInputs = {
      chosen_level: input.plan.walkLevel,
      food_setup_completed: input.foodFlags.foodSetupCompleted,
      ed_signals: input.foodFlags.edSignals,
      low_ea_signals: input.foodFlags.lowEaSignals,
      obstetric_or_lactation: input.foodFlags.obstetricOrLactation,
      clinical_exclusion: input.foodFlags.clinicalExclusion,
      effective_screening_status: input.screeningStatus,
      band: input.band,
      strength_days_per_week: days === 2 || days === 3 || days === 4 ? days : 3,
    };
    return evaluateWalkLevels(payload);
  })();

  const restByBand =
    bandRestDay(input.band) && dayKind !== undefined && dayKind !== "strength" && dayKind !== "rest";

  if (!dayKinds) {
    if (strength) {
      items.push({
        key: "strength",
        kind: "strength",
        status: sessionStatus(input.logsBySession[strength.clientId]),
        titleKey: strength.nameKey,
        supportingKey: "routine.strengthSupporting",
        sessionClientId: strength.clientId,
        isPrimary: false,
      });
    } else {
      items.push({
        key: "rest-fallback",
        kind: "rest",
        status: restStatus(input.restLog),
        titleKey: "routine.rest",
        supportingKey: "routine.restSupporting",
        isPrimary: false,
      });
    }
  } else if (restByBand) {
    items.push({
      key: "rest-band",
      kind: "rest",
      status: restStatus(input.restLog),
      titleKey: "routine.restByBand",
      supportingKey: "routine.restByBandSupporting",
      dayKind,
      isPrimary: false,
    });
  } else if (dayKind === "strength") {
    if (strength) {
      items.push({
        key: "strength",
        kind: "strength",
        status: sessionStatus(input.logsBySession[strength.clientId]),
        titleKey: strength.nameKey,
        supportingKey: "routine.strengthSupporting",
        sessionClientId: strength.clientId,
        dayKind,
        isPrimary: false,
      });
    }
    if (
      walkTargets?.short_walks_enabled &&
      input.walkDaysThisWeek < walkTargets.weekly_goal_days
    ) {
      items.push({
        key: "walk-short",
        kind: "walk",
        status: walkStatus(input.walkLog),
        titleKey: "routine.shortWalk",
        supportingKey: "routine.shortWalkSupporting",
        dayKind,
        shortWalk: true,
        isPrimary: false,
      });
    }
  } else if (dayKind === "complementary") {
    items.push({
      key: "complementary",
      kind: "complementary",
      status: complementaryStatus(input.complementaryLog),
      titleKey: "routine.complementary",
      supportingKey: "routine.complementarySupporting",
      dayKind,
      isPrimary: false,
    });
    items.push({
      key: "walk-full",
      kind: "walk",
      status: walkStatus(input.walkLog),
      titleKey: "routine.walk",
      supportingKey: "routine.walkSupporting",
      dayKind,
      isPrimary: false,
    });
  } else if (dayKind === "walk") {
    items.push({
      key: "walk-full",
      kind: "walk",
      status: walkStatus(input.walkLog),
      titleKey: "routine.walk",
      supportingKey: "routine.walkSupporting",
      dayKind,
      isPrimary: false,
    });
  } else if (dayKind === "rest") {
    items.push({
      key: "rest-planned",
      kind: "rest",
      status: restStatus(input.restLog),
      titleKey: "routine.rest",
      supportingKey: "routine.restSupporting",
      dayKind,
      isPrimary: false,
    });
  }

  const marked = markPrimary(items);
  const dayClosed = marked.length > 0 && marked.every((item) => item.status !== "pending");
  const weeklyGoal = walkTargets?.weekly_goal_days ?? Number(rules.weekly_goal_days);
  const showWeekly = Boolean(walkTargets?.show_weekly_total && !input.foodFlags.edSignals);

  return {
    items: marked,
    weeklyWalkDays: input.walkDaysThisWeek,
    weeklyWalkGoal: weeklyGoal,
    showWeeklyWalkRow: showWeekly,
    dayClosed,
  };
};