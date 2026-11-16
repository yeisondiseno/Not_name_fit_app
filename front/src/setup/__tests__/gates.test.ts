import { resolvedTrainingSetupRoute, strengthLocked } from "@/setup/gates";

describe("setup gates", () => {
  const base = {
    v3TrainingSetup: true,
    onboardingVariant: "v3" as const,
    onboardingComplete: true,
    trainingSetupCompletedAt: null,
    trainingSetupStep: 0,
    healthCheckAnswered: false,
    goalSet: false,
    accountState: "active" as const,
  };

  it("locks strength until training setup completes", () => {
    expect(strengthLocked(base)).toBe(true);
    expect(strengthLocked({ ...base, trainingSetupCompletedAt: "2026-01-01T00:00:00Z" })).toBe(
      false,
    );
    expect(strengthLocked({ ...base, v3TrainingSetup: false })).toBe(false);
  });

  it("routes to health check first when missing screening", () => {
    expect(resolvedTrainingSetupRoute(base, null)).toBe("TrainingSetupHealth");
    expect(
      resolvedTrainingSetupRoute({ ...base, trainingSetupStep: 5, healthCheckAnswered: false }, null),
    ).toBe("TrainingSetupHealth");
  });

  it("skips inventory when place is gym", () => {
    expect(
      resolvedTrainingSetupRoute({ ...base, healthCheckAnswered: true, trainingSetupStep: 7 }, "gym"),
    ).toBe("TrainingSetupReveal");
  });
});