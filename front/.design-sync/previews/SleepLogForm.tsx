import { useState } from "react";
import { SleepLogForm } from "front";

export const Default = () => {
  const [hours, setHours] = useState("7.5");
  const [quality, setQuality] = useState(4);
  return (
    <SleepLogForm
      hours={hours}
      quality={quality}
      onHoursChange={setHours}
      onQualityChange={setQuality}
      onSubmit={() => {}}
    />
  );
};
