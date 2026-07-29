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
  const icons = { green: "●", yellow: "●", red: "●" } as const;

  return (
    <View style={styles.pill} accessibilityLabel={label}>
      <Text variant="label" style={styles.text}>
        {icons[band]} {label}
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
      backgroundColor: theme.colors[bgKey],
      borderRadius: theme.radius.pill,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
    },
    text: { color: theme.colors[fgKey] },
  });
};
