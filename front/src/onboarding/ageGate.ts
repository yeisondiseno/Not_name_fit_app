// Utils
import { BIRTH_YEAR_MIN, MIN_AGE_YEARS } from "@/onboarding/limits";

export const currentUtcYear = (now: Date = new Date()): number => now.getUTCFullYear();

/** Self-declared 18+: only a birth year that is certainly under 18 blocks. */
export const isUnderAge = (birthYear: number, currentYear: number): boolean =>
  currentYear - birthYear < MIN_AGE_YEARS;

export const isFutureYear = (birthYear: number, currentYear: number): boolean =>
  birthYear > currentYear;

export const isValidBirthYear = (birthYear: number, currentYear: number): boolean =>
  Number.isInteger(birthYear) &&
  birthYear >= BIRTH_YEAR_MIN &&
  !isFutureYear(birthYear, currentYear);

const pad2 = (n: number) => String(n).padStart(2, "0");

/** Build ISO date from parts; returns null when invalid calendar date. */
export const birthDateFromParts = (year: number, month: number, day: number): string | null => {
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }
  return `${year}-${pad2(month)}-${pad2(day)}`;
};

/** Exact 18+ on server UTC calendar day (client pre-check). */
export const isMinorOnBirthDate = (isoDate: string, now: Date = new Date()): boolean => {
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return true;
  }
  const y = parts[0]!;
  const m = parts[1]!;
  const d = parts[2]!;
  const eighteenth = new Date(Date.UTC(y + MIN_AGE_YEARS, m - 1, d));
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  return today < eighteenth;
};
