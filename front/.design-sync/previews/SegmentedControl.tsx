import { useState } from "react";
import { SegmentedControl } from "front";

const options = [
  { value: "performance", label: "Rendimiento" },
  { value: "health", label: "Salud" },
  { value: "fat_loss", label: "Pérdida de grasa" },
] as const;

export const Default = () => {
  const [value, setValue] = useState<(typeof options)[number]["value"]>("performance");
  return <SegmentedControl options={options} value={value} onChange={setValue} />;
};
