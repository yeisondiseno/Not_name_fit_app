/** Slice 3 stub until Food setup (Slice 6). Default: level 3 hidden, no ED signals. */

export type FoodFlagsStub = {
  foodSetupCompleted: boolean;
  edSignals: boolean;
  lowEaSignals: boolean;
  obstetricOrLactation: boolean;
  clinicalExclusion: boolean;
};

export const readFoodFlagsStub = (
  foodSetupCompletedAt: string | null | undefined,
): FoodFlagsStub => ({
  foodSetupCompleted: Boolean(foodSetupCompletedAt),
  edSignals: false,
  lowEaSignals: false,
  obstetricOrLactation: false,
  clinicalExclusion: false,
});