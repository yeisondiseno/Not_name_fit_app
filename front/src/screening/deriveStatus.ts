/** Twin of `back/app/modules/screening/domain/rules.py`. */

export type QuestionFlag = "general" | "obstetric";

export type ScreeningQuestion = {
  id: string;
  flag: QuestionFlag;
};

export type Questionnaire = {
  version: string;
  questions: ScreeningQuestion[];
  rule: "any_true_is_limited";
};

export type ScreeningAnswers = Record<string, boolean>;

export type ScreeningOutcome = {
  status: "cleared" | "limited";
  flagged: string[];
  requires_obstetric_clearance: boolean;
};

export class InvalidAnswersError extends Error {
  constructor() {
    super("invalid_answers");
    this.name = "InvalidAnswersError";
  }
}

export const validateAnswers = (
  questionnaire: Questionnaire,
  answers: Record<string, unknown>,
): ScreeningAnswers => {
  const ids = questionnaire.questions.map((question) => question.id);
  const answerKeys = Object.keys(answers);
  if (answerKeys.length !== ids.length || ids.some((id) => !(id in answers))) {
    throw new InvalidAnswersError();
  }
  if (answerKeys.some((key) => !ids.includes(key))) {
    throw new InvalidAnswersError();
  }
  if (ids.some((id) => typeof answers[id] !== "boolean")) {
    throw new InvalidAnswersError();
  }
  return Object.fromEntries(ids.map((id) => [id, Boolean(answers[id])]));
};

export const deriveStatus = (
  questionnaire: Questionnaire,
  answers: Record<string, unknown>,
): ScreeningOutcome => {
  const valid = validateAnswers(questionnaire, answers);
  const obstetricIds = new Set(
    questionnaire.questions.filter((question) => question.flag === "obstetric").map((q) => q.id),
  );
  const flagged = questionnaire.questions.map((q) => q.id).filter((id) => valid[id]);
  return {
    status: flagged.length > 0 ? "limited" : "cleared",
    flagged,
    requires_obstetric_clearance: flagged.some((id) => obstetricIds.has(id)),
  };
};
