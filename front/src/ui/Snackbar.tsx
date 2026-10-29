// React
import { useEffect, useMemo, useRef } from "react";
// React Native
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
// Libraries
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Hooks
import { useReduceMotion } from "@/hooks/useReduceMotion";

// Components
import { Text } from "@/ui/Text";

// Utils
import { useFeedbackStore, type SnackbarTone } from "@/stores/feedbackStore";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Constants
const DURATION_MS = 4000;
const DURATION_WITH_ACTION_MS = 6500;
const ENTER_MS = 220;
const EXIT_MS = 160;

const accentKey = {
  success: "success",
  error: "danger",
  info: "info",
} as const satisfies Record<SnackbarTone, keyof Theme["colors"]>;

/** Global, Material-style transient feedback. Sits above the tab bar and safe area. */
export const Snackbar = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => makeStyles(theme, insets.bottom), [theme, insets.bottom]);
  const snackbar = useFeedbackStore((state) => state.snackbar);
  const dismiss = useFeedbackStore((state) => state.dismissSnackbar);
  const progress = useRef(new Animated.Value(0)).current;
  const reduceMotion = useReduceMotion();

  // External system: timer + native-driven animation for the current message.
  useEffect(() => {
    if (!snackbar) {
      return;
    }
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: ENTER_MS,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }).start();
    const announced = snackbar.message ?? (snackbar.messageKey ? t(snackbar.messageKey) : "");
    AccessibilityInfo.announceForAccessibility(announced);

    const timer = setTimeout(
      () => {
        Animated.timing(progress, {
          toValue: 0,
          duration: EXIT_MS,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }).start(({ finished }) => {
          if (finished) {
            dismiss();
          }
        });
      },
      snackbar.actionLabel ? DURATION_WITH_ACTION_MS : DURATION_MS,
    );
    return () => clearTimeout(timer);
  }, [snackbar, progress, dismiss]);

  if (!snackbar) {
    return null;
  }

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [reduceMotion ? 0 : 16, 0],
  });

  const handleAction = (): void => {
    snackbar.onAction?.();
    dismiss();
  };

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[styles.host, { opacity: progress, transform: [{ translateY }] }]}
    >
      <View style={styles.bar} accessibilityLiveRegion="polite" testID="snackbar">
        <View style={[styles.accent, { backgroundColor: theme.colors[accentKey[snackbar.tone]] }]} />
        <Text style={styles.message}>
          {snackbar.message ?? (snackbar.messageKey ? t(snackbar.messageKey) : "")}
        </Text>
        {snackbar.actionLabel ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={snackbar.actionLabel}
            onPress={handleAction}
            hitSlop={8}
            style={styles.action}
            testID="snackbar-action"
          >
            <Text variant="labelLg" style={styles.actionText}>
              {snackbar.actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </Animated.View>
  );
};

const makeStyles = (theme: Theme, bottomInset: number) =>
  StyleSheet.create({
    host: {
      position: "absolute",
      left: theme.layout.screenPaddingH,
      right: theme.layout.screenPaddingH,
      bottom: bottomInset + theme.layout.tabBarHeight + theme.spacing.md,
      zIndex: theme.zIndex.toast,
    },
    bar: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.md,
      minHeight: theme.layout.touchTarget,
      paddingLeft: theme.spacing.lg,
      paddingRight: theme.spacing.sm,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.inverseSurface,
      ...theme.elevation(3),
    },
    accent: { width: 8, height: 8, borderRadius: 4 },
    message: { flex: 1, color: theme.colors.onInverseSurface },
    action: {
      minHeight: theme.layout.touchTarget,
      justifyContent: "center",
      paddingHorizontal: theme.spacing.md,
    },
    actionText: { color: theme.colors.inversePrimary },
  });
