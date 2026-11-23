/** Quantity conversion — twin of `back/app/modules/units/domain/units.py`. */

import bundled from "../../assets/rulesets/units/units.v1.json";

export type RangeCategory = "body_weight" | "body_height" | "inventory_weight" | "set_load";

export type Quantity = { value: number; unit: string };

type Ruleset = typeof bundled;

const ruleset = bundled as Ruleset;

const DECIMALS: Record<RangeCategory, Record<string, number>> = Object.fromEntries(
  Object.entries(ruleset.accepted_ranges).map(([cat, byUnit]) => [
    cat,
    Object.fromEntries(
      Object.entries(byUnit as Record<string, { max_decimals: number }>).map(([u, spec]) => [
        u,
        spec.max_decimals,
      ]),
    ),
  ]),
) as Record<RangeCategory, Record<string, number>>;

const roundHalfUp = (value: number, maxDecimals: number): number => {
  const factor = 10 ** maxDecimals;
  const scaled = value * factor;
  const sign = scaled < 0 ? -1 : 1;
  const abs = Math.abs(scaled);
  const rounded = Math.floor(abs + 0.5);
  return (sign * rounded) / factor;
};

const factorKey = (fromUnit: string, toUnit: string): string | null => {
  const direct = `${fromUnit}_to_${toUnit}` as keyof typeof ruleset.factors;
  if (direct in ruleset.factors) return direct;
  return null;
};

export const convertQuantity = (
  quantity: Quantity,
  toUnit: string,
  category: RangeCategory = "body_weight",
): Quantity => {
  if (quantity.unit === toUnit) return quantity;
  const key = factorKey(quantity.unit, toUnit);
  let factor: number;
  if (key) {
    factor = ruleset.factors[key as keyof typeof ruleset.factors];
  } else {
    const inverse = factorKey(toUnit, quantity.unit);
    if (!inverse) throw new Error(`Cannot convert ${quantity.unit} → ${toUnit}`);
    factor = 1 / ruleset.factors[inverse as keyof typeof ruleset.factors];
  }
  const raw = quantity.value * factor;
  const maxDec = DECIMALS[category]?.[toUnit] ?? 1;
  return { value: roundHalfUp(raw, maxDec), unit: toUnit };
}

export const quantityInRange = (quantity: Quantity, category: RangeCategory): boolean => {
  const spec = (ruleset.accepted_ranges[category] as Record<string, { min: number; max: number }>)[
    quantity.unit
  ];
  if (!spec) return false;
  return quantity.value >= spec.min && quantity.value <= spec.max;
}