// Libraries
import { z } from "zod";

// Utils
import {
  ACTIVITY_EFFORT_OPTIONS,
  ACTIVITY_KIND_OPTIONS,
  ACTIVITY_MINUTES_MAX,
  ACTIVITY_MINUTES_MIN,
  BIRTH_YEAR_MIN,
  DAYS_PER_WEEK_MAX,
  DAYS_PER_WEEK_MIN,
  EQUIPMENT_OPTIONS,
  GOAL_OPTIONS,
  HEIGHT_CM_MAX,
  HEIGHT_CM_MIN,
  RECURRING_ACTIVITIES_MAX,
  SESSION_MINUTES_OPTIONS,
  SEX_OPTIONS,
  SLEEP_BASELINE_HOURS_MAX,
  SLEEP_BASELINE_HOURS_MIN,
  SLEEP_BASELINE_HOURS_STEP,
  TRAINING_EXPERIENCE_OPTIONS,
  WEEKDAY_MAX,
  WEEKDAY_MIN,
  WEIGHT_KG_DECIMALS,
  WEIGHT_KG_MAX,
  WEIGHT_KG_MIN,
} from "@/onboarding/limits";
import { currentUtcYear } from "@/onboarding/ageGate";

const hasDecimals = (value: number, decimals: number): boolean => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor === Number(value.toFixed(decimals));
};

const unique = <T>(items: T[]): boolean => new Set(items).size === items.length;

export const aboutYouSchema = (currentYear: number = currentUtcYear()) =>
  z.object({
    birth_year: z.number().int().min(BIRTH_YEAR_MIN).max(currentYear),
    sex: z.enum(SEX_OPTIONS),
  });

export const bodySchema = z.object({
  weight_kg: z
    .number()
    .min(WEIGHT_KG_MIN)
    .max(WEIGHT_KG_MAX)
    .refine((value) => hasDecimals(value, WEIGHT_KG_DECIMALS)),
  height_cm: z.number().int().min(HEIGHT_CM_MIN).max(HEIGHT_CM_MAX),
});

export const goalSchema = z.object({
  goal: z.enum(GOAL_OPTIONS),
  training_experience: z.enum(TRAINING_EXPERIENCE_OPTIONS),
});

const weekdaySchema = z.number().int().min(WEEKDAY_MIN).max(WEEKDAY_MAX);

export const recurringActivitySchema = z.object({
  client_id: z.string().min(1),
  kind: z.enum(ACTIVITY_KIND_OPTIONS),
  weekdays: z
    .array(weekdaySchema)
    .min(1)
    .max(7)
    .refine(unique),
  minutes: z.number().int().min(ACTIVITY_MINUTES_MIN).max(ACTIVITY_MINUTES_MAX),
  effort: z.enum(ACTIVITY_EFFORT_OPTIONS),
});

export const weekSchema = z.object({
  days_per_week: z.number().int().min(DAYS_PER_WEEK_MIN).max(DAYS_PER_WEEK_MAX),
  session_minutes: z.union([
    z.literal(SESSION_MINUTES_OPTIONS[0]),
    z.literal(SESSION_MINUTES_OPTIONS[1]),
    z.literal(SESSION_MINUTES_OPTIONS[2]),
    z.literal(SESSION_MINUTES_OPTIONS[3]),
  ]),
  equipment: z.enum(EQUIPMENT_OPTIONS),
  recurring_activities: z
    .array(recurringActivitySchema)
    .max(RECURRING_ACTIVITIES_MAX)
    .refine((items) => unique(items.map((item) => item.kind)))
    .refine((items) => unique(items.map((item) => item.client_id))),
});

export const sleepSchema = z.object({
  sleep_baseline_hours: z
    .number()
    .min(SLEEP_BASELINE_HOURS_MIN)
    .max(SLEEP_BASELINE_HOURS_MAX)
    .refine((value) => Math.abs((value / SLEEP_BASELINE_HOURS_STEP) % 1) < 1e-9),
});

export const trainingWeekdaysSchema = (daysPerWeek: number) =>
  z
    .array(weekdaySchema)
    .length(daysPerWeek)
    .refine(unique);

export type AboutYouValues = z.infer<ReturnType<typeof aboutYouSchema>>;
export type BodyValues = z.infer<typeof bodySchema>;
export type GoalValues = z.infer<typeof goalSchema>;
export type WeekValues = z.infer<typeof weekSchema>;
export type SleepValues = z.infer<typeof sleepSchema>;
export type RecurringActivityInput = z.infer<typeof recurringActivitySchema>;
