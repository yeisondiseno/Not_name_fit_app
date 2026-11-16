/** Pick a substitute exercise id (TRD §9.10) — not already used in this session. */

export const pickSubstitute = (
  substitutes: readonly string[] | undefined,
  usedExerciseIds: readonly string[],
  currentExerciseId: string,
): string | null => {
  if (!substitutes?.length) {
    return null;
  }
  const used = new Set(usedExerciseIds.filter((id) => id !== currentExerciseId));
  return substitutes.find((id) => !used.has(id)) ?? null;
};