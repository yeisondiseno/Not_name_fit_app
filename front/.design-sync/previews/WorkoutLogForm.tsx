import { useState } from "react";
import { WorkoutLogForm } from "front";

export const Default = () => {
  const [type, setType] = useState<"strength" | "cardio" | "mixed" | "other">("strength");
  const [duration, setDuration] = useState("45");
  const [rpe, setRpe] = useState(6);
  return (
    <WorkoutLogForm
      type={type}
      duration={duration}
      rpe={rpe}
      onTypeChange={setType}
      onDurationChange={setDuration}
      onRpeChange={setRpe}
      onSubmit={() => {}}
    />
  );
};
