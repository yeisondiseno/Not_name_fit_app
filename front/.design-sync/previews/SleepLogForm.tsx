import { useState } from "react";
import { SleepLogForm } from "front";

export const Default = () => {
  const [bedTime, setBedTime] = useState("22:45");
  const [wakeTime, setWakeTime] = useState("06:15");
  const [hours, setHours] = useState(7);
  const [quality, setQuality] = useState<number | null>(4);
  return (
    <SleepLogForm
      bedTime={bedTime}
      wakeTime={wakeTime}
      hours={hours}
      quality={quality}
      prefilled
      onBedTimeChange={setBedTime}
      onWakeTimeChange={setWakeTime}
      onHoursChange={setHours}
      onQualityChange={setQuality}
      onSubmit={() => {}}
    />
  );
};
