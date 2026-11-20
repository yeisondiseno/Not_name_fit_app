import * as fs from "fs";
import * as path from "path";

import { evaluateAgeBounds } from "@/units/ageBounds";
import { convertQuantity, quantityInRange, type Quantity } from "@/units/convert";
import { resolveRegion } from "@/units/region";

const repoRoot = path.resolve(__dirname, "../../../..");

const loadFixtures = (dir: string): Array<{ name: string; data: Record<string, unknown> }> => {
  const full = path.join(repoRoot, "rulesets", dir, "fixtures");
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith(".json"))
    .map((name) => ({
      name: name.replace(/\.json$/, ""),
      data: JSON.parse(fs.readFileSync(path.join(full, name), "utf-8")) as Record<string, unknown>,
    }));
};

describe("units.v1 parity", () => {
  for (const { name, data } of loadFixtures("units")) {
    it(name, () => {
      const inputs = data.inputs as Record<string, unknown>;
      const expected = data.expected as Record<string, unknown>;
      const q = { value: Number(inputs.value), unit: String(inputs.unit) } satisfies Quantity;
      if (inputs.to_unit !== undefined) {
        const out = convertQuantity(q, String(inputs.to_unit), inputs.category as never);
        expect(out.value).toBe(expected.value);
        expect(out.unit).toBe(expected.unit);
      } else {
        expect(quantityInRange(q, inputs.category as never)).toBe(expected.in_range);
      }
    });
  }
});

describe("age_bounds.v1 parity", () => {
  for (const { name, data } of loadFixtures("age")) {
    it(name, () => {
      const inputs = data.inputs as { birth_year: number; reference_year: number };
      const expected = data.expected as Record<string, unknown>;
      const out = evaluateAgeBounds(inputs.birth_year, inputs.reference_year);
      expect(out.age_min).toBe(expected.age_min);
      expect(out.age_max).toBe(expected.age_max);
      expect(out.p1_show).toBe(expected.p1_show);
      expect(out.over45_prompt).toBe(expected.over45_prompt);
    });
  }
});

describe("region_config.v1 parity", () => {
  for (const { name, data } of loadFixtures("safety")) {
    it(name, () => {
      const inputs = data.inputs as { device_region?: string };
      const expected = data.expected as Record<string, unknown>;
      const region = resolveRegion(inputs.device_region);
      expect(region.region_key).toBe(expected.region_key);
      expect(region.unit_system_default).toBe(expected.unit_system_default);
      expect(region.emergency_key).toBe(expected.emergency_key);
      expect(region.crisis_key).toBe(expected.crisis_key);
      expect(region.copy_verified).toBe(expected.copy_verified);
    });
  }
});