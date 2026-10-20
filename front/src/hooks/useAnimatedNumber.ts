// React
import { useEffect, useRef, useState } from "react";
// React Native
import { Animated, Easing } from "react-native";

// Hooks
import { useReduceMotion } from "@/hooks/useReduceMotion";

// Constants
const DURATION_MS = 600;

/**
 * Counts from the previously shown value to the new one. The first value renders as-is,
 * so the index only moves when the user's own log moved it.
 */
export const useAnimatedNumber = (
  value: number,
): { display: number; progress: Animated.Value } => {
  const reduceMotion = useReduceMotion();
  const [display, setDisplay] = useState(value);
  const progress = useRef(new Animated.Value(value)).current;

  // External system: frame-driven animation of a numeric value.
  useEffect(() => {
    if (reduceMotion) {
      progress.setValue(value);
      setDisplay(value);
      return;
    }
    const id = progress.addListener(({ value: current }) => setDisplay(Math.round(current)));
    Animated.timing(progress, {
      toValue: value,
      duration: DURATION_MS,
      easing: Easing.out(Easing.exp),
      useNativeDriver: false,
    }).start();
    return () => progress.removeListener(id);
  }, [value, reduceMotion, progress]);

  return { display, progress };
};
