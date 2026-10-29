// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";

// Libraries
import { useTranslation } from "react-i18next";

// Components
import { EmptyState } from "@/ui/EmptyState";
import { Text } from "@/ui/Text";

// Utils
import { bandColorKey } from "@/ui/theme/colors";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { Band } from "@/recovery/types";

export type TrendPoint = {
  date: string;
  value: number;
  /** Spoken value for screen readers, e.g. "7.5 h". Defaults to the raw value. */
  label?: string;
  /** When present, the bar takes the band's color so the history reads as rest / moderate / push. */
  band?: Band;
};

const formatDay = (isoDate: string, locale: string): string =>
  new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" }).format(
    new Date(`${isoDate}T12:00:00`),
  );

type TrendMiniProps = {
  title: string;
  points: TrendPoint[];
  emptyMessage: string;
  maxValue?: number;
};

export const TrendMini = ({ title, points, emptyMessage, maxValue = 100 }: TrendMiniProps) => {
  const { i18n } = useTranslation();
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const locale = i18n.language.startsWith("en") ? "en-US" : "es-CO";

  if (points.length === 0) {
    return <EmptyState title={title} description={emptyMessage} />;
  }

  return (
    <View style={styles.wrap}>
      <Text variant="h3" accessibilityRole="header">
        {title}
      </Text>
      <View style={styles.chart}>
        {points.map((point, index) => {
          const heightPct = Math.max(8, (point.value / maxValue) * 100);
          const isLatest = index === points.length - 1;
          return (
            <View
              key={point.date}
              style={styles.barWrap}
              accessible
              accessibilityLabel={`${formatDay(point.date, locale)}: ${point.label ?? point.value}`}
            >
              <View
                style={[
                  styles.bar,
                  {
                    height: `${heightPct}%`,
                    backgroundColor: point.band
                      ? theme.colors[bandColorKey[point.band]]
                      : theme.colors.primary,
                    opacity: isLatest ? 1 : 0.7,
                  },
                ]}
              />
              <Text variant="micro" muted={!isLatest}>
                {point.date.slice(-2)}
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
    wrap: { gap: theme.spacing.md },
    chart: {
      flexDirection: "row",
      alignItems: "flex-end",
      gap: theme.spacing.sm,
      height: 80,
    },
    barWrap: {
      flex: 1,
      alignItems: "center",
      justifyContent: "flex-end",
      gap: theme.spacing.xs,
      height: "100%",
    },
    bar: {
      width: "100%",
      minHeight: 4,
      borderRadius: theme.radius.sm,
    },
  });
