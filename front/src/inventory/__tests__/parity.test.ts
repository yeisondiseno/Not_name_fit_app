import fs from "fs";
import path from "path";

import { inventoryFeasibility } from "@/inventory/feasibility";

type Fixture = {
  inputs: {
    place: "gym" | "home";
    package: string | null;
    items: Record<string, unknown>;
    days_asked?: number;
  };
  expected: {
    offered_days: number[];
    low_stimulus: boolean;
    reason_keys: string[];
  };
};

const fixturesDir = path.resolve(
  __dirname,
  "../../../../rulesets/plan/inventory_fixtures",
);

const fixturePaths = fs.readdirSync(fixturesDir).filter((name) => name.endsWith(".json"));

describe("inventoryFeasibility parity", () => {
  it.each(fixturePaths)("%s", (fileName) => {
    const fixture = JSON.parse(
      fs.readFileSync(path.join(fixturesDir, fileName), "utf-8"),
    ) as Fixture;
    const result = inventoryFeasibility(
      fixture.inputs.place,
      fixture.inputs.package,
      fixture.inputs.items,
      fixture.inputs.days_asked,
    );
    expect(result).toEqual(fixture.expected);
  });
});