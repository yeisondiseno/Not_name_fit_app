// Libraries
import * as Crypto from "expo-crypto";

// Utils
import { getDatabase, isoNow, randomId } from "@/db/database";

// Types
import {
  DEFAULT_GOAL,
  DEFAULT_SLEEP_HOURS,
  DEFAULT_THEME,
  DEFAULT_TRAINING_DAYS,
  DEFAULT_WAKE_TIME,
  type LocalUser,
  type UserGoal,
} from "@/domain/types";

type UserRow = {
  id: string;
  client_id: string;
  identifier: string | null;
  goal: UserGoal;
  training_days_per_week: number;
  target_sleep_hours: number;
  desired_wake_time: string | null;
  night_mode_auto_enabled: number;
  locale: "es" | "en";
  theme_override: "system" | "light" | "dark";
  onboarding_complete: number;
  consent_granted_at: string | null;
  created_at: string;
  updated_at: string;
};

const mapUser = (row: UserRow): LocalUser => ({
  id: row.id,
  clientId: row.client_id,
  identifier: row.identifier,
  goal: row.goal,
  trainingDaysPerWeek: row.training_days_per_week,
  targetSleepHours: row.target_sleep_hours,
  desiredWakeTime: row.desired_wake_time,
  nightModeAutoEnabled: (row.night_mode_auto_enabled ?? 1) !== 0,
  locale: row.locale,
  themeOverride: row.theme_override,
  onboardingComplete: row.onboarding_complete === 1,
  consentGrantedAt: row.consent_granted_at,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const createLocalUser = async (identifier: string): Promise<LocalUser> => {
  const db = await getDatabase();
  const id = randomId();
  const clientId = Crypto.randomUUID();
  const now = isoNow();

  await db.runAsync(
    `INSERT INTO users (
      id, client_id, identifier, goal, training_days_per_week, target_sleep_hours,
      desired_wake_time, night_mode_auto_enabled,
      locale, theme_override, onboarding_complete, consent_granted_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, 'es', ?, 0, NULL, ?, ?);`,
    [
      id,
      clientId,
      identifier,
      DEFAULT_GOAL,
      DEFAULT_TRAINING_DAYS,
      DEFAULT_SLEEP_HOURS,
      DEFAULT_WAKE_TIME,
      DEFAULT_THEME,
      now,
      now,
    ],
  );

  const row = await db.getFirstAsync<UserRow>("SELECT * FROM users WHERE id = ?;", [id]);
  if (!row) {
    throw new Error("Failed to create local user");
  }
  return mapUser(row);
};

export const getActiveUser = async (): Promise<LocalUser | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<UserRow>(
    "SELECT * FROM users ORDER BY created_at DESC LIMIT 1;",
  );
  return row ? mapUser(row) : null;
};

export const updateUserProfile = async (
  userId: string,
  patch: Partial<
    Pick<
      LocalUser,
      | "goal"
      | "trainingDaysPerWeek"
      | "targetSleepHours"
      | "desiredWakeTime"
      | "nightModeAutoEnabled"
      | "locale"
      | "themeOverride"
      | "onboardingComplete"
      | "consentGrantedAt"
    >
  >,
): Promise<LocalUser> => {
  const db = await getDatabase();
  const current = await db.getFirstAsync<UserRow>("SELECT * FROM users WHERE id = ?;", [userId]);
  if (!current) {
    throw new Error("User not found");
  }

  const next = {
    goal: patch.goal ?? current.goal,
    training_days_per_week: patch.trainingDaysPerWeek ?? current.training_days_per_week,
    target_sleep_hours: patch.targetSleepHours ?? current.target_sleep_hours,
    desired_wake_time:
      patch.desiredWakeTime === undefined
        ? current.desired_wake_time
        : patch.desiredWakeTime,
    night_mode_auto_enabled:
      patch.nightModeAutoEnabled === undefined
        ? current.night_mode_auto_enabled
        : patch.nightModeAutoEnabled
          ? 1
          : 0,
    locale: patch.locale ?? current.locale,
    theme_override: patch.themeOverride ?? current.theme_override,
    onboarding_complete:
      patch.onboardingComplete === undefined
        ? current.onboarding_complete
        : patch.onboardingComplete
          ? 1
          : 0,
    consent_granted_at: patch.consentGrantedAt ?? current.consent_granted_at,
    updated_at: isoNow(),
  };

  await db.runAsync(
    `UPDATE users SET
      goal = ?, training_days_per_week = ?, target_sleep_hours = ?,
      desired_wake_time = ?, night_mode_auto_enabled = ?,
      locale = ?, theme_override = ?, onboarding_complete = ?,
      consent_granted_at = ?, updated_at = ?
    WHERE id = ?;`,
    [
      next.goal,
      next.training_days_per_week,
      next.target_sleep_hours,
      next.desired_wake_time,
      next.night_mode_auto_enabled,
      next.locale,
      next.theme_override,
      next.onboarding_complete,
      next.consent_granted_at,
      next.updated_at,
      userId,
    ],
  );

  const row = await db.getFirstAsync<UserRow>("SELECT * FROM users WHERE id = ?;", [userId]);
  if (!row) {
    throw new Error("User not found after update");
  }
  return mapUser(row);
};

export const deleteAllUsers = async (): Promise<void> => {
  const db = await getDatabase();
  await db.execAsync(`
    DELETE FROM recovery_scores;
    DELETE FROM nutrition_checkins;
    DELETE FROM daily_checkins;
    DELETE FROM workout_logs;
    DELETE FROM sleep_logs;
    DELETE FROM users;
  `);
};
