import { nextStep } from "@/training/nextStep";

const base = {
  exerciseId: "ex1",
  targetWorkingSets: 3,
  isLastExercise: false,
  probeDone: false,
};

describe("nextStep", () => {
  it("starts with approach", () => {
    expect(nextStep({ ...base, setsInExercise: 0 })).toBe("approach");
  });

  it("asks probe after first set when not done", () => {
    expect(nextStep({ ...base, setsInExercise: 1 })).toBe("probe");
  });

  it("moves to working after probe", () => {
    expect(nextStep({ ...base, setsInExercise: 2, probeDone: true })).toBe("working");
  });

  it("ends exercise when working quota met", () => {
    expect(nextStep({ ...base, setsInExercise: 5, probeDone: true })).toBe("exercise_done");
  });

  it("ends session on last exercise", () => {
    expect(
      nextStep({ ...base, setsInExercise: 5, probeDone: true, isLastExercise: true }),
    ).toBe("session_done");
  });
});