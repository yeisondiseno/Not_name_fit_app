// React
import { useMemo, type ReactNode } from "react";
// React Native
import { ScrollView, StyleSheet, View, type ScrollViewProps } from "react-native";
// Libraries
import { SafeAreaView, useSafeAreaInsets, type Edge } from "react-native-safe-area-context";

// Components
import { SyncStatusBanner } from "@/ui/SyncStatusBanner";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type ScreenScrollProps = ScrollViewProps & {
  children: ReactNode;
  header?: ReactNode;
  footerInset?: number;
  /** Screens with a nav header should omit top — default excludes top safe area. */
  safeAreaEdges?: Edge[];
  /** Off for nested flows (e.g. training setup) where the banner retriggers layout loops. */
  showSyncBanner?: boolean;
};

export const ScreenScroll = ({
  children,
  header,
  footerInset = 0,
  safeAreaEdges = ["left", "right"],
  showSyncBanner = true,
  contentContainerStyle,
  ...rest
}: ScreenScrollProps) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(
    () => makeStyles(theme, insets.bottom + footerInset),
    [theme, insets.bottom, footerInset],
  );

  return (
    <SafeAreaView style={styles.safe} edges={safeAreaEdges}>
      {showSyncBanner ? <SyncStatusBanner /> : null}
      {header}
      <ScrollView
        contentContainerStyle={[styles.content, contentContainerStyle]}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        {...rest}
      >
        <View style={styles.inner}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
};

const makeStyles = (theme: Theme, bottomPad: number) =>
  StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      paddingBottom: bottomPad + theme.layout.tabBarHeight,
    },
    inner: {
      paddingHorizontal: theme.layout.screenPaddingH,
      paddingTop: theme.spacing.md,
      gap: theme.spacing.lg,
      maxWidth: theme.layout.contentMaxWidth,
      alignSelf: "center",
      width: "100%",
    },
  });
