// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { BandPill } from "@/ui/BandPill";
import { Card } from "@/ui/Card";
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { LocalPlanSession } from "@/domain/types";
import type { adjustSession } from "@/plan/adjustSession";

type AdjustSessionResult = ReturnType<typeof adjustSession>;

type TodaySessionCardProps = {
  session: LocalPlanSession | undefined;
  adjusted: AdjustSessionResult | null;
  band: "green" | "yellow" | "red";
  lowConfidence: boolean;
  limited: boolean;
};

export const TodaySessionCard = ({
  session,
  adjusted,
  band,
  lowConfidence,
  limited,
}: TodaySessionCardProps) => {
  const { t } = useTranslation(["today", "plan", "training"]);
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  if (limited) {
    return (
      <Card testID="today-session-card">
        <Text variant="h3" accessibilityRole="header">
          {t("todaySessionTitle")}
        </Text>
        <Text>{t("lightActivityBody")}</Text>
      </Card>
    );
  }

  if (!session) {
    return (
      <Card testID="today-session-card">
        <Text variant="h3" accessibilityRole="header">
          {t("todaySessionTitle")}
        </Text>
        <Text muted>{t("restDaySessionCopy")}</Text>
      </Card>
    );
  }

  const copyKey = adjusted?.copy_key?.replace("training.", "") ?? null;
  const estimateTag = lowConfidence ? t("sessionEstimateTag") : "";

  return (
    <Card testID="today-session-card">
      <View style={styles.row}>
        <Text variant="h3" accessibilityRole="header">
          {t("todaySessionTitle")}
        </Text>
        <BandPill band={band} label={t(`band_${band}`)} />
      </View>
      <Text variant="bodyLg">
        {t(session.nameKey, { ns: "plan" })}
        {estimateTag ? ` · ${estimateTag}` : ""}
      </Text>
      <Text muted>
        {t("todaySessionMeta", {
          minutes: session.plannedMinutes,
          adjustment: copyKey ? t(copyKey, { ns: "training", ...adjusted?.copy_params }) : t("todaySessionAsPlanned"),
        })}
      </Text>
    </Card>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.xs,
    },
  });
