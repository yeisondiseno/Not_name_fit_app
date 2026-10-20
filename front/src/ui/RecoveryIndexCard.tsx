// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Hooks
import { useAnimatedNumber } from "@/hooks/useAnimatedNumber";

// Components
import { BandMeter } from "@/ui/BandMeter";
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

// Constants
const confidenceKey = {
  high: "confidenceHigh",
  medium: "confidenceMedium",
  low: "confidenceLow",
} as const;

const ScoredCard = ({ score }: { score: RecoveryIndexView }) => {
  const { t } = useTranslation("today");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const { display, progress } = useAnimatedNumber(score.value);
  const lowConfidence = score.confidence === "low";
  const bandLabel = t(`band_${score.band}`);
  const confidenceText = t(confidenceKey[score.confidence]);
  const reasonText = score.reason ? t(score.reason.key, score.reason.params) : null;
  // Low confidence: the reason names the missing log, which says more than the generic copy.
  const bodyText = lowConfidence && reasonText ? reasonText : score.bandCopy.recommendation;
  const showReason = Boolean(reasonText) && !lowConfidence;

  return (
    <Card
      style={styles.card}
      testID="recovery-index-card"
      accessible
      accessibilityLabel={`${score.bandCopy.label}. ${bodyText} ${showReason ? `${reasonText} ` : ""}${t("indexTitle")}: ${score.value} / 100${lowConfidence ? "" : `, ${bandLabel}`}. ${confidenceText}`}
    >
      <View style={styles.decision}>
        <Text variant="h1" accessibilityRole="header">
          {score.bandCopy.label}
        </Text>
        <Text variant="bodyLg">{bodyText}</Text>
        {showReason ? (
          <Text muted style={styles.reason} testID="recovery-index-reason">
            {reasonText}
          </Text>
        ) : null}
      </View>

      <View style={styles.evidence}>
        <View style={styles.scoreRow}>
          <Num variant="display" style={styles.value} testID="recovery-index-value">
            {lowConfidence ? `≈${display}` : display}
          </Num>
          <View style={styles.scoreMeta}>
            <Text variant="label">{t("indexTitle")}</Text>
            <Text variant="meta" muted>
              {confidenceText}
            </Text>
          </View>
        </View>
        <BandMeter band={score.band} progress={progress} lowConfidence={lowConfidence} />
      </View>
    </Card>
  );
};

export const RecoveryIndexCard = ({ score, loading }: RecoveryIndexCardProps) => {
  const { t } = useTranslation("today");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  if (score) {
    return <ScoredCard score={score} />;
  }

  if (loading) {
    return (
      <Card style={styles.card}>
        <Skeleton height={32} width="70%" />
        <Skeleton height={20} width="90%" />
        <Skeleton height={40} width="40%" />
      </Card>
    );
  }

  return (
    <Card style={styles.card} testID="recovery-index-card">
      <View style={styles.decision}>
        <Text variant="h2" accessibilityRole="header">
          {t("emptyTitle")}
        </Text>
        <Text variant="bodyLg">{t("emptyBody")}</Text>
      </View>
    </Card>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    card: { gap: theme.spacing["2xl"], padding: theme.spacing["2xl"] },
    decision: { gap: theme.spacing.sm },
    reason: { marginTop: theme.spacing.xs },
    evidence: {
      gap: theme.spacing.md,
      paddingTop: theme.spacing.lg,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.border,
    },
    scoreRow: { flexDirection: "row", alignItems: "center", gap: theme.spacing.md },
    value: { color: theme.colors.foreground, minWidth: 56 },
    scoreMeta: { flex: 1, gap: 2 },
  });
