// Utils
import { catalogById, type BandRule, type PlanTemplates } from "@/plan/templates";
import { bundledPlanTemplates } from "@/plan/templates";
import { roundHalfUp } from "@/plan/dates";

// Types
import type {
  AdjustedSession,
  AdjustmentMode,
  BandName,
  ConfidenceName,
  PlanExercise,
  PlanSession,
} from "@/plan/types";

const bandRule = (
  templates: PlanTemplates,
  band: BandName,
  confidence: ConfidenceName,
): BandRule => templates.band_adjustments[band]?.[confidence] ?? { mode: "as_planned" };

const reduceSets = (sets: number, remainingPct: number): number =>
  Math.max(1, roundHalfUp(sets * remainingPct));

type PainSwapResult = {
  exercises: PlanExercise[];
  unresolvedPainExerciseIds: string[];
};

export const swapForPain = (
  exercises: PlanExercise[],
  painAreas: string[],
  templates: PlanTemplates,
): PainSwapResult => {
  if (painAreas.length === 0) {
    return { exercises, unresolvedPainExerciseIds: [] };
  }
  const byId = catalogById(templates);
  const result: PlanExercise[] = [];
  const unresolvedPainExerciseIds: string[] = [];
  for (const exercise of exercises) {
    const catalog = byId[exercise.id];
    const loads = catalog?.loads_area ?? [];
    if (!loads.some((area) => painAreas.includes(area))) {
      result.push(exercise);
      continue;
    }
    const substitution = (catalog?.substitutions ?? [])
      .map((id) => byId[id])
      .find((item) => item && !item.loads_area.some((area) => painAreas.includes(area)));
    if (!substitution) {
      unresolvedPainExerciseIds.push(exercise.id);
      result.push(exercise);
      continue;
    }
    result.push({
      ...exercise,
      id: substitution.id,
      name_key: substitution.name_key,
      movement: substitution.movement,
      muscles_primary: [...substitution.muscles_primary],
      muscles_secondary: [...substitution.muscles_secondary],
    });
  }
  return { exercises: result, unresolvedPainExerciseIds };
};

const applyTrim = (session: PlanSession, rule: BandRule): PlanSession => {
  const remaining = 1 - (rule.set_reduction_pct ?? 33) / 100;
  const rirAdd = rule.rir_add ?? 0;
  const rirFloor = rule.rir_floor ?? 0;
  return {
    ...session,
    exercises: session.exercises.map((item) => ({
      ...item,
      sets: reduceSets(item.sets, remaining),
      rir_min: Math.max(rirFloor, item.rir_min + rirAdd),
      rir_max: Math.max(rirFloor, item.rir_max + rirAdd),
    })),
  };
};

const applyRecovery = (session: PlanSession, rule: BandRule): PlanSession => {
  const volumePct = (rule.volume_pct_max ?? 50) / 100;
  const rirMin = rule.rir_min ?? 4;
  let minutes = session.planned_minutes;
  if (rule.minutes_min !== undefined) {
    minutes = Math.max(rule.minutes_min, minutes);
  }
  if (rule.minutes_max !== undefined) {
    minutes = Math.min(rule.minutes_max, minutes);
  }
  return {
    ...session,
    kind: "recovery",
    name_key: rule.session_name_key ?? "plan.session.recovery",
    planned_minutes: minutes,
    exercises: session.exercises.map((item) => ({
      ...item,
      sets: reduceSets(item.sets, volumePct),
      rir_min: Math.max(rirMin, item.rir_min),
      rir_max: Math.max(rirMin, item.rir_max),
    })),
  };
};

const applyLightOrRest = (session: PlanSession, rule: BandRule): PlanSession => ({
  ...session,
  kind: "recovery",
  name_key: rule.session_name_key ?? "plan.session.recovery",
  planned_minutes: Math.min(session.planned_minutes, 20),
  exercises: [],
});

const MODE_APPLY: Record<AdjustmentMode, (session: PlanSession, rule: BandRule) => PlanSession> = {
  as_planned: (session) => session,
  trim: applyTrim,
  recovery: applyRecovery,
  light_or_rest: applyLightOrRest,
};

const COPY_KEY: Record<AdjustmentMode, string | null> = {
  as_planned: null,
  trim: "training.adjust.yellow",
  recovery: "training.adjust.redRecovery",
  light_or_rest: "training.adjust.redLow",
};

export const adjustSession = (
  session: PlanSession,
  band: BandName,
  confidence: ConfidenceName,
  painAreas: string[],
  templates: PlanTemplates = bundledPlanTemplates,
): AdjustedSession => {
  const rule = bandRule(templates, band, confidence);
  const mode = rule.mode;
  const painSwap = swapForPain(session.exercises, painAreas, templates);
  const swapped: PlanSession = {
    ...session,
    exercises: painSwap.exercises,
  };
  let next = MODE_APPLY[mode](swapped, rule);
  if (rule.intervals_to_easy_cardio && next.kind === "cardio") {
    next = { ...next, name_key: "plan.session.walkMobility" };
  }

  const setsBefore = session.exercises.reduce((sum, item) => sum + item.sets, 0);
  const setsAfter = next.exercises.reduce((sum, item) => sum + item.sets, 0);
  const rirMin = next.exercises[0]?.rir_min ?? 0;
  const rirMax = next.exercises[0]?.rir_max ?? 0;
  const greenLow = mode === "as_planned" && Boolean(rule.no_top_sets);
  const painCopy =
    painSwap.unresolvedPainExerciseIds.length > 0 ? "training.adjust.painUnresolved" : null;
  const copyKey = painCopy ?? (greenLow ? "training.adjust.greenLow" : COPY_KEY[mode]);

  return {
    session: next,
    copy_key: copyKey,
    copy_params: {
      setsRemoved: Math.max(0, setsBefore - setsAfter),
      rirMin,
      rirMax,
      minutesMin: rule.minutes_min ?? next.planned_minutes,
      minutesMax: rule.minutes_max ?? next.planned_minutes,
    },
    why_key: "training.adjust.whyBody",
    mode,
    progression_allowed: Boolean(rule.progression_allowed),
    no_top_sets: Boolean(rule.no_top_sets),
    keep_loads: Boolean(rule.keep_loads),
    unresolved_pain_exercise_ids: painSwap.unresolvedPainExerciseIds,
  };
};
