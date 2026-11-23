import { useFlag } from "@/flags/useFlag";
import { GuidedSessionScreen } from "@/app/training/GuidedSessionScreen";
import { SessionScreen } from "@/app/training/SessionScreen";

/** Routes to v2 session logger or v3 guided flow per `v3_guided_session`. */
export const TrainingSessionRoute = () => {
  const guided = useFlag("v3_guided_session");
  return guided ? <GuidedSessionScreen /> : <SessionScreen />;
};