// React
import { useMemo } from "react";
// React Native
import { StyleSheet } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { BandPill } from "@/ui/BandPill";
import { Card } from "@/ui/Card";
import { Num } from "@/ui/Num";
import { Skeleton } from "@/ui/Skeleton";
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { RecoveryIndexView } from "@/recovery/useRecoveryIndex";

type RecoveryIndexCardProps = {
  score: RecoveryIndexView | null;
  loading?: boolean;
};

export const RecoveryIndexCard = ({ score, loading }: RecoveryIndexCardProps) => {
  const { t } = useTranslation("today");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  if (loading) {
    return (
      <Card style={styles.card}>
        <Skeleton height={20} width="40%" />
        <Skeleton height={64} width="30%" />
        <Skeleton height={16} width="80%" />
      </Card>
    );
  }

  if (!score) {
    return (
      <Card style={styles.card}>
        <Text variant="h3">{t("indexTitle")}</Text>
        <Text muted>{t("lowConfidenceHint")}</Text>
      </Card>
    );
  }

  return (
    <Card
      style={styles.card}
      testID="recovery-index-card"
      accessible
      accessibilityLabel={`${t("indexTitle")} ${score.value}. ${score.bandCopy.label}. ${score.bandCopy.recommendation}`}
    >
      <Text variant="label" muted>
        {t("indexTitle")}
      </Text>
      <Num variant="index" style={styles.value} testID="recovery-index-value">
        {score.value}
      </Num>
      <BandPill band={score.band} label={score.bandCopy.label} />
      <Text style={styles.recommendation}>{score.bandCopy.recommendation}</Text>
      {score.confidence === "low" ? (
        <Text variant="meta" muted style={styles.lowConfidence}>
          {t("lowConfidenceHint")}
        </Text>
      ) : null}
    </Card>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    card: { gap: theme.spacing.md },
    value: { color: theme.colors.foreground },
    recommendation: { color: theme.colors.foregroundMuted },
    lowConfidence: { marginTop: theme.spacing.xs },
  });
