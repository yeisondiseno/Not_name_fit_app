import { useState } from "react";
import { NutritionCheckin } from "front";

export const Default = () => {
  const [adherence, setAdherence] = useState(2);
  const [hydration, setHydration] = useState<boolean | null>(true);
  return (
    <NutritionCheckin
      adherence={adherence}
      hydration={hydration}
      onAdherenceChange={setAdherence}
      onHydrationChange={setHydration}
      onSubmit={() => {}}
    />
  );
};
