// Types
import type { RecoveryRuleset } from "@/recovery/types";

import bundledRuleset from "../../assets/rulesets/recovery_ruleset.json";

let cachedRuleset: RecoveryRuleset | null = null;

export const getBundledRuleset = (): RecoveryRuleset => {
  if (!cachedRuleset) {
    cachedRuleset = bundledRuleset as RecoveryRuleset;
  }
  return cachedRuleset;
};

export const getRulesetChecksumPlaceholder = (): string => "bundled-v1";
