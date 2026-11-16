/** 7-day `day_kinds` pattern (app-flow §5.1 "Week structure and day kinds"). Twin: `day_kinds.py`. */

export type DayKind = "strength" | "complementary" | "walk" | "rest";

export type DayKindsMap = Record<`${1 | 2 | 3 | 4 | 5 | 6 | 7}`, DayKind>;

const SLOT_COUNTS: Record<
  2 | 3 | 4,
  { complementary: number; walk: number; rest: number }
> = {
  2: { complementary: 2, walk: 2, rest: 1 },
  3: { complementary: 2, walk: 1, rest: 1 },
  4: { complementary: 1, walk: 1, rest: 1 },
};

const norm = (day: number): number => ((day - 1 + 7) % 7) + 1;

const pickRestDay = (strengthDays: number[]): number => {
  const sorted = [...strengthDays].sort((a, b) => a - b);
  for (let i = 0; i < sorted.length - 1; i += 1) {
    const current = sorted[i];
    const next = sorted[i + 1];
    if (current === undefined || next === undefined) {
      continue;
    }
    if (next - current === 1) {
      return norm(next + 1);
    }
  }
  const last = sorted[sorted.length - 1];
  if (sorted.length >= 2 && sorted[0] === 1 && last === 7) {
    return norm(last + 1);
  }
  const first = sorted[0] ?? 1;
  return norm(first - 1);
};

const validateStrengthDays = (
  strengthWeekdays: number[],
  daysPerWeek: number,
): void => {
  if (strengthWeekdays.length !== daysPerWeek) {
    throw new Error("strength_weekdays_mismatch");
  }
  const unique = new Set(strengthWeekdays);
  if (unique.size !== strengthWeekdays.length) {
    throw new Error("strength_weekdays_duplicate");
  }
  for (const day of strengthWeekdays) {
    if (day < 1 || day > 7) {
      throw new Error("strength_weekday_out_of_range");
    }
  }
};

export const computeDayKinds = (
  strengthWeekdays: number[],
  strengthDaysPerWeek: 2 | 3 | 4,
): DayKindsMap => {
  validateStrengthDays(strengthWeekdays, strengthDaysPerWeek);
  const counts = SLOT_COUNTS[strengthDaysPerWeek];
  const strength = new Set(strengthWeekdays);
  const restDay = pickRestDay(strengthWeekdays);
  const result: Partial<DayKindsMap> = {};

  for (let w = 1; w <= 7; w += 1) {
    if (strength.has(w)) {
      result[String(w) as keyof DayKindsMap] = "strength";
    }
  }
  result[String(restDay) as keyof DayKindsMap] = "rest";

  const openDays: number[] = [];
  for (let w = 1; w <= 7; w += 1) {
    if (!strength.has(w) && w !== restDay) {
      openDays.push(w);
    }
  }

  let complementaryLeft = counts.complementary;
  let walkLeft = counts.walk;
  const assigned = new Map<number, DayKind>();

  for (const day of openDays) {
    if (complementaryLeft > 0 && walkLeft > 0) {
      const prev = assigned.get(norm(day - 1));
      const next = assigned.get(norm(day + 1));
      const neighborComplementary =
        prev === "complementary" || next === "complementary";
      if (neighborComplementary) {
        assigned.set(day, "walk");
        walkLeft -= 1;
      } else {
        assigned.set(day, "complementary");
        complementaryLeft -= 1;
      }
    } else if (complementaryLeft > 0) {
      assigned.set(day, "complementary");
      complementaryLeft -= 1;
    } else if (walkLeft > 0) {
      assigned.set(day, "walk");
      walkLeft -= 1;
    }
  }

  for (const [day, kind] of assigned) {
    result[String(day) as keyof DayKindsMap] = kind;
  }

  return result as DayKindsMap;
};

export const summarizeDayKinds = (
  map: DayKindsMap,
): Record<DayKind, number> => {
  const tally: Record<DayKind, number> = {
    strength: 0,
    complementary: 0,
    walk: 0,
    rest: 0,
  };
  for (let w = 1; w <= 7; w += 1) {
    const kind = map[String(w) as keyof DayKindsMap];
    if (kind) {
      tally[kind] += 1;
    }
  }
  return tally;
};
