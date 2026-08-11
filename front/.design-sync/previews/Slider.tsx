import { useState } from "react";
import { Slider } from "front";

export const Default = () => {
  const [value, setValue] = useState(3);
  return <Slider label="Energía" min={1} max={5} value={value} onChange={setValue} />;
};

export const WideRange = () => {
  const [value, setValue] = useState(6);
  return <Slider label="Esfuerzo percibido (RPE)" min={1} max={10} value={value} onChange={setValue} />;
};
