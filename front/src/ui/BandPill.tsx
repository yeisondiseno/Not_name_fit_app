// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";

// Components
import { Text } from "@/ui/Text";

// Utils
import { bandColorKey, onBandColorKey } from "@/ui/theme/colors";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { Band } from "@/recovery/types";

type BandPillProps = {
  band: Band;
  label: string;
};

export const BandPill = ({ band, label }: BandPillProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme, band), [theme, band]);

  return (
    <View style={styles.pill} accessibilityLabel={label}>
      <View style={styles.dot} />
      <Text variant="label" style={styles.text}>
        {label}
      </Text>
    </View>
  );
};

const makeStyles = (theme: Theme, band: Band) => {
  const bgKey = bandColorKey[band];
  const fgKey = onBandColorKey[band];

  return StyleSheet.create({
    pill: {
      alignSelf: "flex-start",
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
      backgroundColor: theme.colors[bgKey],
      borderRadius: theme.radius.pill,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.colors[fgKey],
    },
    text: { color: theme.colors[fgKey] },
  });
};
