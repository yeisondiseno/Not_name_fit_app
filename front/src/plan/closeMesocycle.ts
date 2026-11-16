import bundled from "../../assets/rulesets/plan/closing.v1.json";

export type ClosingInputs = Record<string, number | boolean>;

export type ClosingResult = {
  decision_code: string;
  params: Record<string, number | string | boolean>;
};

const WEEK2_ALLOWED = new Set([
  "keep_repeat_insufficient_data",
  "keep_progress",
  "reactive_deload",
  "swap_for_pain",
  "reduce_days_or_minutes",
]);

const rules = bundled as {
  thresholds: {
    min_sessions_with_set_logs: number;
    yellow_red_days_reactive: number;
    adherence_high: number;
    adherence_low: number;
    adherence_add_day: number;
    progress_main_lifts_min: number;
    rir_drift_max: number;
    rir_over_target_weeks: number;
    rir_over_target_delta: number;
    stall_weeks_min: number;
    lifts_down_sessions_min: number;
    avg_rpe_high: number;
    volume_cut_factor: number;
    max_yellow_red_per_week: number;
    exercise_swap_threshold?: number;
  };
  function_version: string;
};

const num = (inputs: ClosingInputs, key: string, fallback = 0): number => {
  const value = inputs[key];
  return typeof value === "number" ? value : fallback;
};

const decide = (inputs: ClosingInputs, week2Only: boolean): ClosingResult => {
  const t = rules.thresholds;
  const sessions = num(inputs, "sessions_with_set_logs");
  if (sessions < t.min_sessions_with_set_logs) {
    return {
      decision_code: "keep_repeat_insufficient_data",
      params: { sessions_with_set_logs: sessions },
    };
  }

  const adherence = num(inputs, "adherence_rate", 1);
  const yellowRed = num(inputs, "yellow_red_days_max_per_week");
  const painSubs = num(inputs, "pain_substitutions");
  const painEvents = num(inputs, "pain_events_total");
  const exerciseSwaps = num(inputs, "exercise_swap_count");
  const swapThreshold = t.exercise_swap_threshold ?? 2;

  if (painSubs > 0 || painEvents > 0 || exerciseSwaps >= swapThreshold) {
    const code = "swap_for_pain";
    const params = {
      pain_events_total: painEvents,
      pain_substitutions: painSubs,
      exercise_swap_count: exerciseSwaps,
    };
    if (week2Only && !WEEK2_ALLOWED.has(code)) {
      return { decision_code: "keep_progress", params: { mapped_from: code } };
    }
    return { decision_code: code, params };
  }

  const liftsDown = num(inputs, "lifts_down_sessions");
  const avgRpe = num(inputs, "avg_rpe");
  if (
    yellowRed >= t.yellow_red_days_reactive ||
    liftsDown >= t.lifts_down_sessions_min ||
    avgRpe >= t.avg_rpe_high
  ) {
    return {
      decision_code: "reactive_deload",
      params: {
        yellow_red_days_max_per_week: yellowRed,
        lifts_down_sessions: liftsDown,
        avg_rpe: avgRpe,
      },
    };
  }

  if (adherence < t.adherence_low) {
    return {
      decision_code: "reduce_days_or_minutes",
      params: { adherence_rate: adherence },
    };
  }

  if (!week2Only) {
    const rirDrift = num(inputs, "rir_drift_max");
    const rirOverWeeks = num(inputs, "rir_over_target_weeks");
    if (rirDrift >= t.rir_over_target_delta && rirOverWeeks >= t.rir_over_target_weeks) {
      return {
        decision_code: "raise_load_or_effort",
        params: { rir_drift_max: rirDrift, rir_over_target_weeks: rirOverWeeks },
      };
    }
    const stallWeeks = num(inputs, "stall_weeks_max");
    if (stallWeeks >= t.stall_weeks_min) {
      return { decision_code: "add_sets_stalled", params: { stall_weeks_max: stallWeeks } };
    }
  }

  const progress = num(inputs, "progress_main_lifts_rate");
  const rirDrift = num(inputs, "rir_drift_max");
  if (
    adherence >= t.adherence_high &&
    progress >= t.progress_main_lifts_min &&
    rirDrift <= t.rir_drift_max &&
    yellowRed <= t.max_yellow_red_per_week &&
    painEvents === 0
  ) {
    return {
      decision_code: "keep_progress",
      params: {
        adherence_rate: adherence,
        progress_main_lifts_rate: progress,
        rir_drift_max: rirDrift,
      },
    };
  }

  if (!week2Only && inputs.user_wants_add_day === true) {
    if (adherence >= t.adherence_add_day && yellowRed <= t.max_yellow_red_per_week) {
      return { decision_code: "add_day", params: { adherence_rate: adherence } };
    }
  }

  if (week2Only) {
    return { decision_code: "keep_progress", params: { adherence_rate: adherence } };
  }

  return {
    decision_code: "cut_volume_or_deload",
    params: { volume_cut_factor: t.volume_cut_factor },
  };
};

export const closeMesocycle = (inputs: ClosingInputs): ClosingResult => decide(inputs, false);

export const weekTwoReview = (inputs: ClosingInputs): ClosingResult => decide(inputs, true);

export const closingFunctionVersion = (): string =>
  (bundled as { function_version: string }).function_version ?? "1.0.0";