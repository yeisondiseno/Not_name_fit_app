// Utils
import type {
  Band,
  Confidence,
  FactorName,
  RecoveryRuleset,
  ScoreInputs,
  ScoreOutput,
  WorkoutInput,
} from "./types";

// Constants
const FACTOR_ORDER: FactorName[] = ["sleep", "load", "checkin", "nutrition"];

export const roundHalfUp = (value: number): number => {
  if (value >= 0) {
    return Math.floor(value + 0.5);
  }
  return Math.ceil(value - 0.5);
};

export const round4 = (value: number): number => roundHalfUp(value * 10_000) / 10_000;

export const clamp = (value: number, low: number, high: number): number =>
  Math.max(low, Math.min(high, value));

const parseDateUtc = (value: string): Date => {
  const parts = value.split("-").map(Number);
  const year = parts[0] ?? 0;
  const month = parts[1] ?? 1;
  const day = parts[2] ?? 1;
  return new Date(Date.UTC(year, month - 1, day));
};

const dayOffset = (end: string, day: string): number => {
  const ms = parseDateUtc(end).getTime() - parseDateUtc(day).getTime();
  return Math.round(ms / 86_400_000);
};

const dailyLoads = (
  workouts: WorkoutInput[],
  end: string,
  windowDays: number,
): number[] => {
  const loads = Array.from({ length: windowDays }, () => 0);
  for (const workout of workouts) {
    const offset = dayOffset(end, workout.date);
    if (offset >= 0 && offset < windowDays) {
      loads[offset] = (loads[offset] ?? 0) + workout.rpe * workout.duration_min;
    }
  }
  return loads;
};

const scoreSleep = (
  sleep: NonNullable<ScoreInputs["sleep"]>,
  baseline: NonNullable<ScoreInputs["baseline"]>,
  params: RecoveryRuleset["factor_params"]["sleep"],
): number => {
  // 1.2.0+: only a deficit costs points; a long (recovery) night is not scored down.
  const penalizeSurplus = params.penalize_surplus ?? true;
  const target = baseline.target_sleep_hours;
  const gap = penalizeSurplus ? Math.abs(sleep.hours - target) : Math.max(0, target - sleep.hours);
  const durationRatio = 1 - gap / params.full_penalty_deficit_h;
  const durationScore = clamp(100 * durationRatio, 0, 100);
  const qualityScore = 100 * (sleep.quality / params.quality_max);
  const mixed =
    params.duration_weight * durationScore + params.quality_weight * qualityScore;
  return roundHalfUp(clamp(mixed, 0, 100));
};

const scoreLoad = (
  workouts: WorkoutInput[],
  asOf: string,
  params: RecoveryRuleset["factor_params"]["load"],
): number => {
  const loads = dailyLoads(workouts, asOf, params.chronic_days);
  const acute =
    loads.slice(0, params.acute_days).reduce((sum, item) => sum + item, 0) /
    params.acute_days;
  const chronic = loads.reduce((sum, item) => sum + item, 0) / params.chronic_days;

  if (acute < 1e-9 && chronic < 1e-9) {
    return params.empty_window_score;
  }

  const ratio = acute / Math.max(chronic, 1);
  if (ratio <= params.ratio_low) {
    return 100;
  }
  if (ratio >= params.ratio_high) {
    return 0;
  }
  const mapped =
    (100 * (params.ratio_high - ratio)) / (params.ratio_high - params.ratio_low);
  return roundHalfUp(clamp(mapped, 0, 100));
};

const scoreCheckin = (
  checkin: NonNullable<ScoreInputs["checkin"]>,
  params: RecoveryRuleset["factor_params"]["checkin"],
): number => {
  const energy = checkin.energy / params.scale_max;
  const mood = checkin.mood / params.scale_max;
  const soreness = (params.scale_max + 1 - checkin.soreness) / params.scale_max;
  return roundHalfUp(clamp((100 * (energy + mood + soreness)) / 3, 0, 100));
};

const scoreNutrition = (
  nutrition: NonNullable<ScoreInputs["nutrition"]>,
  params: RecoveryRuleset["factor_params"]["nutrition"],
): number => {
  let score =
    (100 * (nutrition.adherence - 1)) / (params.adherence_max - 1);
  if (nutrition.hydration) {
    score = Math.min(100, score + params.hydration_bonus);
  }
  return roundHalfUp(clamp(score, 0, 100));
};

const bandFor = (
  value: number,
  bands: RecoveryRuleset["thresholds"]["bands"],
): Band => {
  if (value >= bands.green_min) {
    return "green";
  }
  if (value >= bands.yellow_min) {
    return "yellow";
  }
  return "red";
};

const confidenceFor = (
  present: FactorName[],
  conf: RecoveryRuleset["thresholds"]["confidence"],
): Confidence => {
  const requiredOk = conf.required_for_high.every((item) => present.includes(item));
  if (present.length >= conf.high_min_present && requiredOk) {
    return "high";
  }
  if (present.length >= conf.medium_min_present) {
    return "medium";
  }
  return "low";
};

export const computeScore = (
  inputs: ScoreInputs,
  ruleset: RecoveryRuleset,
): ScoreOutput => {
  const baseline = inputs.baseline ?? { target_sleep_hours: 7 };
  const scores = {} as Partial<Record<FactorName, number>>;
  const present: FactorName[] = [];

  if (inputs.sleep != null) {
    scores.sleep = scoreSleep(inputs.sleep, baseline, ruleset.factor_params.sleep);
    present.push("sleep");
  }

  if (inputs.workouts !== undefined && inputs.workouts !== null) {
    scores.load = scoreLoad(inputs.workouts, inputs.date, ruleset.factor_params.load);
    present.push("load");
  }

  if (inputs.checkin != null) {
    scores.checkin = scoreCheckin(inputs.checkin, ruleset.factor_params.checkin);
    present.push("checkin");
  }

  if (inputs.nutrition != null) {
    scores.nutrition = scoreNutrition(
      inputs.nutrition,
      ruleset.factor_params.nutrition,
    );
    present.push("nutrition");
  }

  if (present.length === 0) {
    return {
      value: 50,
      band: bandFor(50, ruleset.thresholds.bands),
      confidence: "low",
      factors: {},
      ruleset_version: ruleset.version,
    };
  }

  const weightSum = present.reduce((sum, name) => sum + ruleset.weights[name], 0);
  const factors: Partial<Record<FactorName, number>> = {};
  let contribSum = 0;

  for (const name of FACTOR_ORDER) {
    if (!present.includes(name)) {
      continue;
    }
    const renorm = ruleset.weights[name] / weightSum;
    const contrib = round4((renorm * ((scores[name] as number) - 50)) / 100);
    factors[name] = contrib;
    contribSum += contrib;
  }

  const value = clamp(roundHalfUp(50 + 100 * contribSum), 0, 100);

  return {
    value,
    band: bandFor(value, ruleset.thresholds.bands),
    confidence: confidenceFor(present, ruleset.thresholds.confidence),
    factors,
    ruleset_version: ruleset.version,
  };
};
