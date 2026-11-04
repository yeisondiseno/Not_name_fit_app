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
