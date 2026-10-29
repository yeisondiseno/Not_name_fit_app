export const PAIN_AREA_IDS = [
  "shoulder",
  "elbow_wrist",
  "lower_back",
  "hip",
  "knee",
  "ankle",
  "other",
] as const;

export type PainAreaId = (typeof PAIN_AREA_IDS)[number];

export const isPainAreaId = (value: string): value is PainAreaId =>
  (PAIN_AREA_IDS as readonly string[]).includes(value);
