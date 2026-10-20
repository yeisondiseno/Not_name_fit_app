// React
import { useEffect, useState } from "react";
// React Native
import { AccessibilityInfo } from "react-native";

/** Mirrors the OS "reduce motion" / "remove animations" setting. */
export const useReduceMotion = (): boolean => {
  const [reduceMotion, setReduceMotion] = useState(false);

  // External system: OS accessibility setting.
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => sub.remove();
  }, []);

  return reduceMotion;
};
