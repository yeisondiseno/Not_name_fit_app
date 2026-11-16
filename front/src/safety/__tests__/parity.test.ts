import safetyCopy from "../../../../rulesets/safety/safety_copy.v1.json";
import en from "@/i18n/locales/en/safety.json";
import es from "@/i18n/locales/es/safety.json";

const ruleset = safetyCopy as {
  locales: { en: Record<string, string>; es: Record<string, string> };
};

describe("safety_copy.v1 ↔ i18n safety.json", () => {
  it("matches English strings", () => {
    expect(en).toEqual(ruleset.locales.en);
  });

  it("matches Spanish strings", () => {
    expect(es).toEqual(ruleset.locales.es);
  });
});