/** Twin of `back/app/modules/nutrition/domain/food_branches.py`. */

import bundled from "../../assets/rulesets/nutrition/food_branches.v1.json";

export type F4Answer = "yes" | "prefer_not_to_say";

export type FoodTrainingFlags = {
  ed_signals: boolean;
  low_ea_signals: boolean;
  obstetric_or_lactation: boolean;
  clinical_exclusion: boolean;
};

export type FoodBranchResult = {
  branch_table_version: string;
  active_branches: string[];
  lock_sources: string[];
  referral_key: string | null;
  training_flags: FoodTrainingFlags;
};

type FoodBranchesRuleset = typeof bundled;

const rs = bundled as FoodBranchesRuleset;

const edTriggered = (f4: Record<string, F4Answer>): boolean =>
  rs.ed_trigger_codes.some((code) => code in f4);

const lowEaTriggered = (f4: Record<string, F4Answer>): boolean => rs.low_ea_trigger_code in f4;

const clinicalTriggered = (f3: Record<string, unknown>): boolean => {
  const kinds = new Set((f3.condition_kind as string[] | undefined) ?? []);
  if (rs.clinical_condition_kinds.some((k) => kinds.has(k))) {
    return true;
  }
  return Boolean(f3.weight_loss_medication || f3.bariatric_surgery || f3.prescribed_diet);
};

export const f4CodesForStorage = (values: Record<string, string>): Record<string, F4Answer> => {
  const positive = new Set(rs.f4_positive_values);
  const stored: Record<string, F4Answer> = {};
  for (const [key, raw] of Object.entries(values)) {
    if (positive.has(raw as F4Answer)) {
      stored[key] = raw as F4Answer;
    }
  }
  return stored;
};

export const deriveFoodBranches = (input: {
  f4_stored: Record<string, F4Answer>;
  f3?: Record<string, unknown>;
  screening_limited?: boolean;
  screening_obstetric?: boolean;
  breastfeeding?: boolean;
}): FoodBranchResult => {
  const f3 = input.f3 ?? {};
  const active: string[] = [];
  const lockSources: string[] = [];

  if (edTriggered(input.f4_stored)) {
    active.push("ed");
    lockSources.push(...rs.branches.ed.lock_sources);
  }
  if (lowEaTriggered(input.f4_stored)) {
    active.push("low_ea");
    lockSources.push(...rs.branches.low_ea.lock_sources);
  }
  if (clinicalTriggered(f3)) {
    active.push("clinical");
    lockSources.push(...rs.branches.clinical.lock_sources);
  }
  if (input.screening_obstetric || input.breastfeeding) {
    active.push("obstetric");
    lockSources.push(...rs.branches.obstetric.lock_sources);
  }
  if (input.screening_limited) {
    active.push("limited_screening");
  }

  const uniqueLocks = [...new Set(lockSources)];
  const training: FoodTrainingFlags = {
    ed_signals: active.includes("ed"),
    low_ea_signals: active.includes("low_ea"),
    obstetric_or_lactation: active.includes("obstetric"),
    clinical_exclusion: active.includes("clinical"),
  };

  let referralKey: string | null = null;
  for (const branchId of rs.referral_priority) {
    if (active.includes(branchId)) {
      referralKey = rs.branches[branchId as keyof typeof rs.branches].referral_key;
      break;
    }
  }

  return {
    branch_table_version: rs.version,
    active_branches: active,
    lock_sources: uniqueLocks,
    referral_key: referralKey,
    training_flags: training,
  };
};