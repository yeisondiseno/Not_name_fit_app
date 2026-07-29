// React
import { useMemo, type ReactNode } from "react";
// React Native
import { ScrollView, StyleSheet, View, type ScrollViewProps } from "react-native";
// Libraries
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type ScreenScrollProps = ScrollViewProps & {
  children: ReactNode;
  header?: ReactNode;
  footerInset?: number;
};

export const ScreenScroll = ({
  children,
  header,
  footerInset = 0,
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
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      {header}
      <ScrollView
        contentContainerStyle={[styles.content, contentContainerStyle]}
        keyboardShouldPersistTaps="handled"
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
      paddingTop: theme.spacing.lg,
      gap: theme.spacing.lg,
      maxWidth: theme.layout.contentMaxWidth,
      alignSelf: "center",
      width: "100%",
    },
  });
