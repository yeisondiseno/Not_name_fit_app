/** Safety branch → what the meals feature may show (NC §6.3, UX §5). Most restrictive wins. */

// Types
import type { UserGoal } from "@/domain/types";
import type { MealsMode } from "@/nutrition/meals/types";

type Branch = "ed" | "low_ea" | "clinical" | "obstetric";

const OPTIONS_RANK: MealsMode["options"][] = ["on", "ideas", "off"];
const PORTIONS_RANK: MealsMode["portions"][] = ["hands", "noBoost", "none"];

const BRANCH_MODES: Record<Branch, Omit<MealsMode, "plateGoal">> = {
  ed: { options: "ideas", log: false, portions: "none", history: false },
  low_ea: { options: "on", log: false, portions: "noBoost", history: false },
  clinical: { options: "off", log: false, portions: "none", history: false },
  obstetric: { options: "off", log: false, portions: "none", history: false },
};

export const mealsModeFor = (
  flags: { ed: boolean; lowEa: boolean; clinical: boolean; obstetric: boolean },
  effectiveGoal: UserGoal,
): MealsMode => {
  const active: Branch[] = [];
  if (flags.ed) active.push("ed");
  if (flags.lowEa) active.push("low_ea");
  if (flags.clinical) active.push("clinical");
  if (flags.obstetric) active.push("obstetric");

  // ed plates as health (no amounts shown anyway); low_ea gets maintenance-plus carbs.
  const plateGoal: UserGoal = flags.ed ? "health" : flags.lowEa ? "performance" : effectiveGoal;

  return active.reduce<MealsMode>(
    (mode, branch) => {
      const rule = BRANCH_MODES[branch];
      return {
        options: OPTIONS_RANK[Math.max(OPTIONS_RANK.indexOf(mode.options), OPTIONS_RANK.indexOf(rule.options))]!,
        log: mode.log && rule.log,
        portions: PORTIONS_RANK[Math.max(PORTIONS_RANK.indexOf(mode.portions), PORTIONS_RANK.indexOf(rule.portions))]!,
        history: mode.history && rule.history,
        plateGoal,
      };
    },
    { options: "on", log: true, portions: "hands", history: true, plateGoal },
  );
};
