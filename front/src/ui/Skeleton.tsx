// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type SkeletonProps = {
  height?: number;
  width?: number | `${number}%`;
};

export const Skeleton = ({ height = 16, width = "100%" }: SkeletonProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return <View style={[styles.base, { height, width }]} />;
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    base: {
      backgroundColor: theme.colors.backgroundMuted,
      borderRadius: theme.radius.sm,
    },
  });
