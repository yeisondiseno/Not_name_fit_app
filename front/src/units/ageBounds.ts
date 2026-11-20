/** Approximate age bounds — twin of `back/app/modules/age/domain/bounds.py`. */

import bundled from "../../assets/rulesets/age/age_bounds.v1.json";

export type AgeBoundsOutcome = {
  age_min: number;
  age_max: number;
  p1_show: boolean;
  over45_prompt: boolean;
};

const thresholds = bundled.thresholds as {
  p1_show_if_age_min_lte: number;
  over45_prompt_if_age_max_gte: number;
};

export const evaluateAgeBounds = (birthYear: number, referenceYear: number): AgeBoundsOutcome => {
  const age_min = referenceYear - birthYear - 1;
  const age_max = referenceYear - birthYear;
  return {
    age_min,
    age_max,
    p1_show: age_min <= thresholds.p1_show_if_age_min_lte,
    over45_prompt: age_max >= thresholds.over45_prompt_if_age_max_gte,
  };
};