// Libraries
import * as Crypto from "expo-crypto";

// Utils
import { isoNow, randomId, withDatabase } from "@/db/database";
import { clampTarget } from "@/domain/sleepSchedule";

// Types
import {
  DEFAULT_GOAL,
  DEFAULT_SLEEP_HOURS,
  DEFAULT_THEME,
  DEFAULT_TRAINING_DAYS,
  type AccountState,
  type LocalUser,
  type OnboardingVariant,
  type UserGoal,
} from "@/domain/types";

type UserRow = {
  id: string;
  client_id: string;
  identifier: string | null;
  goal: UserGoal;
  training_days_per_week: number;
  target_sleep_hours: number;
  locale: "es" | "en";
  theme_override: "system" | "light" | "dark";
  onboarding_complete: number;
  consent_granted_at: string | null;
  account_state: AccountState;
  onboarding_step: number;
  onboarding_completed_at: string | null;
  onboarding_variant: OnboardingVariant;
  analytics_id: string | null;
  profile_json: string | null;
  server_fetched_at: string | null;
  training_setup_step: number;
  training_setup_completed_at: string | null;
  food_setup_step: number;
  food_setup_completed_at: string | null;
  sleep_setup_step: number;
  sleep_setup_completed_at: string | null;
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
  locale: row.locale,
  themeOverride: row.theme_override,
  onboardingComplete:
    row.onboarding_complete === 1 || Boolean(row.onboarding_completed_at),
  consentGrantedAt: row.consent_granted_at,
  accountState: row.account_state,
  onboardingStep: row.onboarding_step,
  onboardingCompletedAt: row.onboarding_completed_at,
  onboardingVariant: row.onboarding_variant,
  analyticsId: row.analytics_id,
  profileJson: row.profile_json,
  serverFetchedAt: row.server_fetched_at,
  trainingSetupStep: row.training_setup_step ?? 0,
  trainingSetupCompletedAt: row.training_setup_completed_at,
  foodSetupStep: row.food_setup_step ?? 0,
  foodSetupCompletedAt: row.food_setup_completed_at,
  sleepSetupStep: row.sleep_setup_step ?? 0,
  sleepSetupCompletedAt: row.sleep_setup_completed_at,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const createLocalUser = async (
  identifier: string,
  extras: Partial<
    Pick<
      LocalUser,
      | "accountState"
      | "onboardingStep"
      | "analyticsId"
      | "onboardingVariant"
      | "trainingSetupStep"
    >
  > = {},
): Promise<LocalUser> => {
  const id = randomId();
  const clientId = Crypto.randomUUID();
  const now = isoNow();
  const accountState = extras.accountState ?? "onboarding";
  const step = extras.onboardingStep ?? 0;
  const variant = extras.onboardingVariant ?? "full";

  const row = await withDatabase(async (db) => {
    await db.runAsync(
      `INSERT INTO users (
      id, client_id, identifier, goal, training_days_per_week, target_sleep_hours,
      locale, theme_override, onboarding_complete, consent_granted_at, created_at, updated_at,
      account_state, onboarding_step, onboarding_completed_at, onboarding_variant,
      analytics_id, profile_json, server_fetched_at,
      training_setup_step, training_setup_completed_at,
      food_setup_step, food_setup_completed_at,
      sleep_setup_step, sleep_setup_completed_at
    ) VALUES (?, ?, ?, ?, ?, ?, 'es', ?, 0, NULL, ?, ?, ?, ?, NULL, ?, ?, NULL, NULL,
      ?, NULL, 0, NULL, 0, NULL);`,
    [
      id,
      clientId,
      identifier,
      DEFAULT_GOAL,
      DEFAULT_TRAINING_DAYS,
      DEFAULT_SLEEP_HOURS,
      DEFAULT_THEME,
      now,
      now,
      accountState,
      step,
      variant,
      extras.analyticsId ?? null,
      extras.trainingSetupStep ?? 0,
      ],
    );

    const created = await db.getFirstAsync<UserRow>("SELECT * FROM users WHERE id = ?;", [id]);
    if (!created) {
      throw new Error("Failed to create local user");
    }
    return created;
  });
  return mapUser(row);
};

export const getActiveUser = async (): Promise<LocalUser | null> => {
  const row = await withDatabase((db) =>
    db.getFirstAsync<UserRow>("SELECT * FROM users ORDER BY created_at DESC LIMIT 1;"),
  );
  return row ? mapUser(row) : null;
};

export type UserPatch = Partial<
  Pick<
    LocalUser,
    | "goal"
    | "trainingDaysPerWeek"
    | "targetSleepHours"
    | "locale"
    | "themeOverride"
    | "onboardingComplete"
    | "consentGrantedAt"
    | "accountState"
    | "onboardingStep"
    | "onboardingCompletedAt"
    | "onboardingVariant"
    | "analyticsId"
    | "profileJson"
    | "serverFetchedAt"
    | "identifier"
    | "trainingSetupStep"
    | "trainingSetupCompletedAt"
    | "foodSetupStep"
    | "foodSetupCompletedAt"
    | "sleepSetupStep"
    | "sleepSetupCompletedAt"
  >
>;

export const updateUserProfile = async (userId: string, patch: UserPatch): Promise<LocalUser> =>
  withDatabase(async (db) => {
  const current = await db.getFirstAsync<UserRow>("SELECT * FROM users WHERE id = ?;", [userId]);
  if (!current) {
    throw new Error("User not found");
  }

  const onboardingCompletedAt =
    patch.onboardingCompletedAt !== undefined
      ? patch.onboardingCompletedAt
      : current.onboarding_completed_at;
  const onboardingComplete =
    patch.onboardingComplete === undefined
      ? current.onboarding_complete
      : patch.onboardingComplete
        ? 1
        : 0;
  const derivedComplete = onboardingCompletedAt ? 1 : onboardingComplete;

  const next = {
    identifier: patch.identifier ?? current.identifier,
    goal: patch.goal ?? current.goal,
    training_days_per_week: patch.trainingDaysPerWeek ?? current.training_days_per_week,
    // D1: any written target (onboarding "usual hours", setup, server) stays inside 7–9 h.
    target_sleep_hours:
      patch.targetSleepHours !== undefined ? clampTarget(patch.targetSleepHours) : current.target_sleep_hours,
    locale: patch.locale ?? current.locale,
    theme_override: patch.themeOverride ?? current.theme_override,
    onboarding_complete: derivedComplete,
    consent_granted_at: patch.consentGrantedAt ?? current.consent_granted_at,
    account_state: patch.accountState ?? current.account_state,
    onboarding_step: patch.onboardingStep ?? current.onboarding_step,
    onboarding_completed_at: onboardingCompletedAt,
    onboarding_variant: patch.onboardingVariant ?? current.onboarding_variant,
    analytics_id: patch.analyticsId !== undefined ? patch.analyticsId : current.analytics_id,
    profile_json: patch.profileJson !== undefined ? patch.profileJson : current.profile_json,
    server_fetched_at:
      patch.serverFetchedAt !== undefined ? patch.serverFetchedAt : current.server_fetched_at,
    training_setup_step: patch.trainingSetupStep ?? current.training_setup_step ?? 0,
    training_setup_completed_at:
      patch.trainingSetupCompletedAt !== undefined
        ? patch.trainingSetupCompletedAt
        : current.training_setup_completed_at,
    food_setup_step: patch.foodSetupStep ?? current.food_setup_step ?? 0,
    food_setup_completed_at:
      patch.foodSetupCompletedAt !== undefined
        ? patch.foodSetupCompletedAt
        : current.food_setup_completed_at,
    sleep_setup_step: patch.sleepSetupStep ?? current.sleep_setup_step ?? 0,
    sleep_setup_completed_at:
      patch.sleepSetupCompletedAt !== undefined
        ? patch.sleepSetupCompletedAt
        : current.sleep_setup_completed_at,
    updated_at: isoNow(),
  };

  await db.runAsync(
    `UPDATE users SET
      identifier = ?, goal = ?, training_days_per_week = ?, target_sleep_hours = ?,
      locale = ?, theme_override = ?, onboarding_complete = ?,
      consent_granted_at = ?, account_state = ?, onboarding_step = ?,
      onboarding_completed_at = ?, onboarding_variant = ?, analytics_id = ?,
      profile_json = ?, server_fetched_at = ?,
      training_setup_step = ?, training_setup_completed_at = ?,
      food_setup_step = ?, food_setup_completed_at = ?,
      sleep_setup_step = ?, sleep_setup_completed_at = ?,
      updated_at = ?
    WHERE id = ?;`,
    [
      next.identifier,
      next.goal,
      next.training_days_per_week,
      next.target_sleep_hours,
      next.locale,
      next.theme_override,
      next.onboarding_complete,
      next.consent_granted_at,
      next.account_state,
      next.onboarding_step,
      next.onboarding_completed_at,
      next.onboarding_variant,
      next.analytics_id,
      next.profile_json,
      next.server_fetched_at,
      next.training_setup_step,
      next.training_setup_completed_at,
      next.food_setup_step,
      next.food_setup_completed_at,
      next.sleep_setup_step,
      next.sleep_setup_completed_at,
      next.updated_at,
      userId,
    ],
  );

  const row = await db.getFirstAsync<UserRow>("SELECT * FROM users WHERE id = ?;", [userId]);
  if (!row) {
    throw new Error("User not found after update");
  }
  return mapUser(row);
  });

export const deleteAllUsers = async (): Promise<void> => {
  await withDatabase((db) =>
    db.execAsync(`
    DELETE FROM recovery_scores;
    DELETE FROM nutrition_checkins;
    DELETE FROM meal_logs;
    DELETE FROM daily_checkins;
    DELETE FROM session_drafts;
    DELETE FROM exercise_logs;
    DELETE FROM workout_logs;
    DELETE FROM body_weight_logs;
    DELETE FROM plan_proposals;
    DELETE FROM plan_sessions;
    DELETE FROM training_plans;
    DELETE FROM pain_areas;
    DELETE FROM sleep_logs;
    DELETE FROM equipment_inventory;
    DELETE FROM onboarding_outbox;
    DELETE FROM users;
  `),
  );
};

export const clearSyncCursors = async (): Promise<void> => {
  await withDatabase((db) => db.execAsync("DELETE FROM sync_metadata;"));
};
