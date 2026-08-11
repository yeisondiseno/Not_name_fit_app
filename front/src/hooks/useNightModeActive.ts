// React
import { useEffect, useMemo, useState } from "react";

// Utils
import { computeRecommendedBedtime, isInNightModeWindow } from "@/domain/sleepSchedule";
import { DEFAULT_WAKE_TIME } from "@/domain/types";
import { getActiveUser } from "@/repositories/userRepository";

const TICK_MS = 60_000;

export const useNightModeActive = (): boolean => {
  const [now, setNow] = useState(() => new Date());
  const [schedule, setSchedule] = useState<{
    wakeTime: string;
    targetSleepHours: number;
    autoEnabled: boolean;
  } | null>(null);

  useEffect(() => {
    void (async () => {
      const user = await getActiveUser();
      if (!user) {
        setSchedule(null);
        return;
      }
      setSchedule({
        wakeTime: user.desiredWakeTime ?? DEFAULT_WAKE_TIME,
        targetSleepHours: user.targetSleepHours,
        autoEnabled: user.nightModeAutoEnabled,
      });
    })();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), TICK_MS);
    return () => clearInterval(timer);
  }, []);

  return useMemo(() => {
    if (!schedule?.autoEnabled || !schedule.wakeTime) {
      return false;
    }
    const bedtime = computeRecommendedBedtime(schedule.wakeTime, schedule.targetSleepHours);
    return isInNightModeWindow(now, bedtime, schedule.wakeTime);
  }, [now, schedule]);
};
