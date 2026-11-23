// React
import { createContext, useContext, type ReactNode } from "react";

// Types
import type { UserGoal } from "@/domain/types";

type TrainingSetupGoalContextValue = {
  goal: UserGoal | null;
};

const TrainingSetupGoalContext = createContext<TrainingSetupGoalContextValue>({ goal: null });

export const TrainingSetupGoalProvider = ({
  goal,
  children,
}: {
  goal: UserGoal | null;
  children: ReactNode;
}) => (
  <TrainingSetupGoalContext.Provider value={{ goal }}>{children}</TrainingSetupGoalContext.Provider>
);

export const useTrainingSetupGoal = (): TrainingSetupGoalContextValue =>
  useContext(TrainingSetupGoalContext);