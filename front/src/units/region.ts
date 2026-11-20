/** Region defaults and safety copy keys — twin of `region_config.py`. */

import bundled from "../../assets/rulesets/safety/region_config.v1.json";

export type UnitSystem = "imperial" | "metric";

export type RegionConfig = {
  region_key: string;
  unit_system_default: UnitSystem;
  food_example_set: string;
  emergency_key: string;
  crisis_key: string;
  copy_verified: boolean;
};

const ruleset = bundled as {
  regions: Record<
    string,
    {
      unit_system_default: UnitSystem;
      food_example_set: string;
      emergency_key: string;
      crisis_key: string;
      copy_verified?: boolean;
    }
  >;
  unverified_fallback: { emergency_key: string; crisis_key: string };
};

export const normalizeRegion = (deviceRegion: string | null | undefined): string => {
  if (!deviceRegion) return "default";
  const upper = deviceRegion.trim().toUpperCase();
  if (upper in ruleset.regions) return upper;
  return "default";
};

const regionEntry = (key: string) => {
  const entry = ruleset.regions[key] ?? ruleset.regions.default;
  if (!entry) {
    throw new Error("region_config.v1: missing default region");
  }
  return entry;
};

export const resolveRegion = (deviceRegion: string | null | undefined): RegionConfig => {
  const key = normalizeRegion(deviceRegion);
  const entry = regionEntry(key);
  let emergency_key = entry.emergency_key;
  let crisis_key = entry.crisis_key;
  if (!entry.copy_verified) {
    emergency_key = ruleset.unverified_fallback.emergency_key;
    crisis_key = ruleset.unverified_fallback.crisis_key;
  }
  return {
    region_key: key,
    unit_system_default: entry.unit_system_default,
    food_example_set: entry.food_example_set,
    emergency_key,
    crisis_key,
    copy_verified: Boolean(entry.copy_verified),
  };
};