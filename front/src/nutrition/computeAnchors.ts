/** Twin of `back/app/modules/nutrition/domain/anchors.py` — see `rulesets/nutrition/CONTRACT.md`. */

// Utils
import { roundHalfUp } from "@/plan/dates";
import { bundledAnchorsRuleset } from "@/nutrition/anchorsRuleset";

// Types
import type { UserGoal } from "@/domain/types";
import type { AnchorResult, AnchorsRuleset, ComputeAnchorsInput } from "@/nutrition/types";

const WEEKLY_WEIGHT_RATE_KEY = "nutrition.anchor.weeklyWeightRate";

const referenceKg = (
  weightKg: number,
  heightCm: number,
  ruleset: AnchorsRuleset,
): number => {
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  if (bmi >= ruleset.reference_weight.obesity_bmi_min) {
    return ruleset.reference_weight.obesity_reference_bmi * heightM * heightM;
  }
  return weightKg;
};

const resolveWeightRate = (
  goalBlock: AnchorsRuleset["goals"][UserGoal],
  profile: ComputeAnchorsInput["profile"],
  ruleset: AnchorsRuleset,
  screeningLimited: boolean,
  obstetricFlag: boolean,
): AnchorResult["weight_rate"] => {
  const base = goalBlock.weight_rate;

  if (obstetricFlag) {
    return {
      enabled: false,
      kind: "stable",
      pct_min: 0,
      pct_max: 0,
      copy_key: WEEKLY_WEIGHT_RATE_KEY,
    };
  }

  if (screeningLimited) {
    return {
      enabled: true,
      kind: "stable",
      pct_min: 0,
      pct_max: 0,
      copy_key: WEEKLY_WEIGHT_RATE_KEY,
    };
  }

  if (base.kind === "gain") {
    return {
      enabled: true,
      kind: "gain",
      pct_min: base.pct_min ?? 0,
      pct_max: base.pct_max ?? 0,
      copy_key: WEEKLY_WEIGHT_RATE_KEY,
    };
  }

  if (base.kind === "loss") {
    const heightM = profile.height_cm / 100;
    const bmi = profile.weight_kg / (heightM * heightM);
    const lean = bmi <= ruleset.lean_fat_loss.bmi_max_inclusive;
    return {
      enabled: true,
      kind: "loss",
      pct_min: lean ? (base.lean_pct_min ?? base.pct_min ?? 0) : (base.pct_min ?? 0),
      pct_max: lean ? (base.lean_pct_max ?? base.pct_max ?? 0) : (base.pct_max ?? 0),
      copy_key: WEEKLY_WEIGHT_RATE_KEY,
    };
  }

  if (base.kind === "stable_band") {
    const band = base.band_pct ?? 0;
    return {
      enabled: true,
      kind: "stable_band",
      pct_min: -band,
      pct_max: band,
      copy_key: WEEKLY_WEIGHT_RATE_KEY,
    };
  }

  return {
    enabled: true,
    kind: "stable",
    pct_min: 0,
    pct_max: 0,
    copy_key: WEEKLY_WEIGHT_RATE_KEY,
  };
};

export const computeAnchors = (input: ComputeAnchorsInput): AnchorResult => {
  const ruleset = input.ruleset ?? bundledAnchorsRuleset;
  const screeningLimited = input.effectiveScreeningStatus === "limited";
  const obstetricFlag = input.obstetricFlag;

  const effectiveGoal: UserGoal = screeningLimited
    ? ruleset.safety.limited_screening_effective_goal
    : input.profile.goal;

  const goalBlock = ruleset.goals[effectiveGoal];
  const refKg = referenceKg(input.profile.weight_kg, input.profile.height_cm, ruleset);
  const gramsMin = roundHalfUp(ruleset.reference_weight.protein_g_per_kg_min * refKg);
  const gramsMax = roundHalfUp(ruleset.reference_weight.protein_g_per_kg_max * refKg);
  const displayGrams = roundHalfUp((gramsMin + gramsMax) / 2);

  const weightRate = resolveWeightRate(
    goalBlock,
    input.profile,
    ruleset,
    screeningLimited,
    obstetricFlag,
  );

  const weightRateHidden = obstetricFlag || !weightRate.enabled;
  const weightTrackingAllowed = !obstetricFlag;

  let referralCopyKey: string | null = null;
  if (obstetricFlag) {
    referralCopyKey = ruleset.safety.obstetric_referral_key;
  } else if (screeningLimited) {
    referralCopyKey = ruleset.safety.limited_referral_key;
  }

  const anchors: AnchorResult["anchors"] = [
    { id: "protein_meals", copy_key: goalBlock.protein_meals_key },
  ];
  if (weightRate.enabled) {
    anchors.push({ id: "weight_rate", copy_key: WEEKLY_WEIGHT_RATE_KEY });
  }
  anchors.push({ id: "extra", copy_key: goalBlock.extra_anchor_key });

  return {
    ruleset_version: ruleset.version,
    effective_goal: effectiveGoal,
    phase_key: goalBlock.phase_key,
    protein: {
      grams_per_meal_min: gramsMin,
      grams_per_meal_max: gramsMax,
      display_grams_per_meal: displayGrams,
      meals_per_day_min: goalBlock.meals_per_day_min,
      meals_per_day_max: goalBlock.meals_per_day_max,
      every_meal: goalBlock.every_meal,
      context_key: ruleset.protein_context_key,
      examples_key: ruleset.protein_examples_key,
    },
    weight_rate: weightRate,
    anchors,
    guardrails: {
      screening_limited: screeningLimited,
      obstetric: obstetricFlag,
      weight_rate_hidden: weightRateHidden,
      weight_tracking_allowed: weightTrackingAllowed,
      referral_copy_key: referralCopyKey,
    },
  };
};
