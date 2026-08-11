import { useState } from "react";
import { SleepLogForm } from "front";

export const Default = () => {
  const [hours, setHours] = useState("7.5");
  const [quality, setQuality] = useState(4);
  const [sawSunlight, setSawSunlight] = useState<boolean | null>(null);
  return (
    <SleepLogForm
      hours={hours}
      quality={quality}
      sawSunlight={sawSunlight}
      onHoursChange={setHours}
      onQualityChange={setQuality}
      onSawSunlightChange={setSawSunlight}
      onSubmit={() => {}}
    />
  );
};
