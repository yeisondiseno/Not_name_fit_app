// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";

// Components
import { Icon } from "@/ui/Icon";
import { Text } from "@/ui/Text";
import { AppIcons } from "@/ui/icons";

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
    <View style={styles.pill} accessible accessibilityRole="text" accessibilityLabel={label}>
      <Icon icon={AppIcons[bandColorKey[band]]} size={14} color={theme.colors[onBandColorKey[band]]} />
      <Text variant="label" accessible={false} style={styles.text}>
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
    text: { color: theme.colors[fgKey] },
  });
};
