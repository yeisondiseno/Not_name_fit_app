// Types
import type { Questionnaire } from "@/screening/deriveStatus";

import bundled from "../../assets/rulesets/screening/parq7.v1.json";

export const QUESTIONNAIRE_VERSION = "parq7.v1";

let cached: Questionnaire | null = null;

export const loadQuestionnaire = (version: string = QUESTIONNAIRE_VERSION): Questionnaire => {
  if (version !== QUESTIONNAIRE_VERSION) {
    throw new Error(`Unsupported screening version ${version}`);
  }
  if (!cached) {
    const payload = bundled as Questionnaire;
    if (payload.version !== version || payload.rule !== "any_true_is_limited") {
      throw new Error(`Unsupported screening ruleset ${version}`);
    }
    cached = payload;
  }
  return cached;
};

export const questionIds = (): string[] => loadQuestionnaire().questions.map((q) => q.id);
