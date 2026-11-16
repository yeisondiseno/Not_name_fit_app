/** Default complementary checklist (10–15 min core and mobility). */

export const COMPLEMENTARY_EXERCISE_IDS = ["plank", "dead_bug", "glute_bridge"] as const;

export type ComplementaryExerciseId = (typeof COMPLEMENTARY_EXERCISE_IDS)[number];