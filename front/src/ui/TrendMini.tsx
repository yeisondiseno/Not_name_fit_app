// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";

// Components
import { EmptyState } from "@/ui/EmptyState";
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

export type TrendPoint = {
  date: string;
  value: number;
  label?: string;
};

type TrendMiniProps = {
  title: string;
  points: TrendPoint[];
  emptyMessage: string;
  maxValue?: number;
};

export const TrendMini = ({ title, points, emptyMessage, maxValue = 100 }: TrendMiniProps) => {
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  if (points.length === 0) {
    return <EmptyState title={title} description={emptyMessage} />;
  }

  return (
    <View style={styles.wrap}>
      <Text variant="h3">{title}</Text>
      <View style={styles.chart}>
        {points.map((point, index) => {
          const heightPct = Math.max(8, (point.value / maxValue) * 100);
          const isLatest = index === points.length - 1;
          return (
            <View key={point.date} style={styles.barWrap} accessibilityLabel={`${point.date}: ${point.value}`}>
              <View
                style={[
                  styles.bar,
                  isLatest ? styles.barAccent : styles.barDefault,
                  { height: `${heightPct}%` },
                ]}
              />
              <Text variant="micro" muted>
                {point.label ?? point.date.slice(-2)}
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
    barDefault: { backgroundColor: theme.colors.primary },
    barAccent: { backgroundColor: theme.colors.tertiary },
  });
