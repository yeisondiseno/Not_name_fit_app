// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { NextActionId, NextActionParams } from "@/today/nextAction.types";

type NextActionCardProps = {
  actionId: NextActionId;
  params: NextActionParams;
  onPrimary: () => void;
  showPrimary: boolean;
};

const hasPrimaryCta = (actionId: NextActionId): boolean =>
  actionId !== "rest_day" && actionId !== "day_closed";

export const NextActionCard = ({ actionId, params, onPrimary, showPrimary }: NextActionCardProps) => {
  const { t } = useTranslation(["today", "plan", "training"]);
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const sentenceKey = `nextAction_${actionId}_sentence`;
  const ctaKey = `nextAction_${actionId}_cta`;

  const sentenceParams = useMemo(() => {
    if (actionId === "start_session") {
      const name = params.sessionNameKey
        ? t(String(params.sessionNameKey), { ns: "plan", defaultValue: String(params.sessionNameKey) })
        : "";
      const adjustment = params.adjustmentCopyKey
        ? t(String(params.adjustmentCopyKey), { ns: "training", defaultValue: "" })
        : t("nextAction_start_session_adjust_default");
      return {
        name,
        adjustment,
        minutes: params.minutes,
        estimate: params.estimate ? t("sessionEstimateTag") : "",
      };
    }
    return params;
  }, [actionId, params, t]);

  const primaryVisible = showPrimary && hasPrimaryCta(actionId);

  return (
    <Card style={styles.card} testID="today-next-action">
      <View style={styles.content}>
        <Text variant="h2" accessibilityRole="header">
          {t("nextActionTitle")}
        </Text>
        <Text variant="bodyLg">{t(sentenceKey, sentenceParams as Record<string, string>)}</Text>
        {primaryVisible ? (
          <Button label={t(ctaKey)} onPress={onPrimary} fullWidth testID="today-next-action-cta" />
        ) : null}
      </View>
    </Card>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    card: { marginBottom: theme.spacing.sm },
    content: { gap: theme.spacing.md },
  });
