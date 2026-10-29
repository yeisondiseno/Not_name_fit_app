// Utils
import { isFutureYear, isUnderAge, isValidBirthYear } from "../ageGate";

describe("age gate", () => {
  const year = 2026;

  it("treats 18 as eligible and 17 as blocked", () => {
    expect(isUnderAge(2008, year)).toBe(false);
    expect(isUnderAge(2009, year)).toBe(true);
  });

  it("rejects a future year", () => {
    expect(isFutureYear(2027, year)).toBe(true);
    expect(isValidBirthYear(2027, year)).toBe(false);
    expect(isValidBirthYear(1994, year)).toBe(true);
  });
});
