/** Half-up for positive numbers (matches ROUND_HALF_UP, not Python banker's round). */
export const roundHalfUp = (value: number): number => Math.floor(value + 0.5);

const pad2 = (value: number): string => String(value).padStart(2, "0");

export const toIsoDate = (year: number, monthIndex: number, day: number): string => {
  const date = new Date(year, monthIndex, day);
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
};

export const parseIsoDate = (isoDate: string): { year: number; monthIndex: number; day: number } => {
  const [year, month, day] = isoDate.split("-").map(Number);
  return { year: year ?? 1970, monthIndex: (month ?? 1) - 1, day: day ?? 1 };
};

/** ISO weekday 1=Mon … 7=Sun. */
export const isoWeekday = (isoDate: string): number => {
  const { year, monthIndex, day } = parseIsoDate(isoDate);
  const jsDay = new Date(year, monthIndex, day).getDay();
  return jsDay === 0 ? 7 : jsDay;
};

export const isoMondayOf = (isoDate: string): string => {
  const weekday = isoWeekday(isoDate);
  return addIsoDays(isoDate, -(weekday - 1));
};

export const addIsoDays = (isoDate: string, delta: number): string => {
  const { year, monthIndex, day } = parseIsoDate(isoDate);
  return toIsoDate(year, monthIndex, day + delta);
};

export const scheduledOn = (startsOnMonday: string, weekIndex: number, weekday: number): string =>
  addIsoDays(startsOnMonday, (weekIndex - 1) * 7 + (weekday - 1));

export const endsOn = (startsOnMonday: string, mesocycleWeeks: number): string =>
  addIsoDays(startsOnMonday, mesocycleWeeks * 7 - 1);

export const weekdayBefore = (weekday: number): number => (weekday === 1 ? 7 : weekday - 1);
