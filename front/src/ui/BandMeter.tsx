// React
import { useMemo } from "react";
// React Native
import { Animated, StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Icon } from "@/ui/Icon";
import { Text } from "@/ui/Text";
import { AppIcons } from "@/ui/icons";

// Utils
import { getBundledRuleset } from "@/recovery/ruleset";
import { bandColorKey } from "@/ui/theme/colors";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { Band } from "@/recovery/types";

type BandMeterProps = {
  band: Band;
  /** 0–100, animated by the caller so the marker and the number move together. */
  progress: Animated.Value;
  lowConfidence?: boolean;
};

/** Shows where today's index sits on the rest / moderate / push scale. */
export const BandMeter = ({ band, progress, lowConfidence = false }: BandMeterProps) => {
  const { t } = useTranslation("today");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const { green_min: greenMin, yellow_min: yellowMin } = getBundledRuleset().thresholds.bands;

  const segments = [
    { band: "red" as const, flex: yellowMin, label: t("band_red") },
    { band: "yellow" as const, flex: greenMin - yellowMin, label: t("band_yellow") },
    { band: "green" as const, flex: 100 - greenMin, label: t("band_green") },
  ];

  // At low confidence no band is claimed: the scale stays visible but nothing is highlighted.
  const isActive = (segmentBand: Band): boolean => !lowConfidence && segmentBand === band;

  const left = progress.interpolate({
    inputRange: [0, 100],
    outputRange: ["0%", "100%"],
    extrapolate: "clamp",
  });

  return (
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <View style={styles.track}>
        {segments.map((segment) => (
          <View
            key={segment.band}
            style={[
              styles.segment,
              {
                flex: segment.flex,
                backgroundColor: theme.colors[bandColorKey[segment.band]],
                opacity: isActive(segment.band) ? 1 : 0.28,
              },
            ]}
          />
        ))}
        <Animated.View
          style={[styles.marker, lowConfidence ? styles.markerHollow : null, { left }]}
        />
      </View>
      <View style={styles.labels}>
        {segments.map((segment) => {
          const active = isActive(segment.band);
          return (
            <View key={segment.band} style={[styles.labelCell, { flex: segment.flex }]}>
              {active ? (
                <Icon
                  icon={AppIcons[bandColorKey[segment.band]]}
                  size={14}
                  color={theme.colors.foreground}
                />
              ) : null}
              <Text
                variant={active ? "label" : "micro"}
                style={active ? styles.labelActive : styles.labelIdle}
                numberOfLines={1}
              >
                {segment.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    track: {
      flexDirection: "row",
      gap: 2,
      height: 8,
      marginVertical: theme.spacing.xs,
    },
    segment: { height: 8, borderRadius: theme.radius.pill },
    marker: {
      position: "absolute",
      top: -4,
      width: 4,
      height: 16,
      marginLeft: -2,
      borderRadius: 2,
      backgroundColor: theme.colors.foreground,
    },
    markerHollow: {
      backgroundColor: theme.colors.card,
      borderWidth: 1.5,
      borderColor: theme.colors.foreground,
    },
    labels: { flexDirection: "row", gap: 2, marginTop: theme.spacing.xs },
    labelCell: { flexDirection: "row", alignItems: "center", gap: 4, minWidth: 0 },
    labelActive: { color: theme.colors.foreground },
    labelIdle: { color: theme.colors.foregroundFaint },
  });
