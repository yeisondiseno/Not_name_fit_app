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
import { Stack } from "@/ui/layout/Stack";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { LocalPlanProposal } from "@/plan/proposalTypes";

type ProposalCardProps = {
  proposal: LocalPlanProposal;
  busy?: boolean;
  onAccept: () => void;
  onDismiss: () => void;
};

const reasonKeyOf = (reasonKey: string): string => {
  const map: Record<string, string> = {
    "training.proposal.stalledProgress": "proposalReasonStalled",
    "training.proposal.recoveryWeek": "proposalReasonRecovery",
    "training.proposal.liftsDown": "proposalReasonLiftsDown",
    "mesocycle_closing.keep_progress": "systemReviewKeepProgress",
    "mesocycle_closing.reactive_deload": "systemReviewReactiveDeload",
    "mesocycle_closing.keep_repeat_insufficient_data": "systemReviewInsufficient",
  };
  return map[reasonKey] ?? "proposalReasonGeneric";
};

const parseReasonParams = (raw: string): Record<string, number> => {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return Object.fromEntries(
      Object.entries(parsed).filter(([, value]) => typeof value === "number"),
    ) as Record<string, number>;
  } catch {
    return {};
  }
};

export const ProposalCard = ({ proposal, busy, onAccept, onDismiss }: ProposalCardProps) => {
  const { t } = useTranslation("training");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const reasonKey = reasonKeyOf(proposal.reasonKey);
  const reasonParams = useMemo(() => parseReasonParams(proposal.reasonParamsJson), [proposal.reasonParamsJson]);

  const testId =
    proposal.origin !== "coach" ? "system-review-card" : "coach-proposal-card";

  return (
    <Card testID={testId}>
      <Text variant="labelLg" accessibilityRole="header">
        {proposal.origin === "coach" ? t("proposalCardTitle") : t("systemReviewCardTitle")}
      </Text>
      <Text style={styles.body}>{t(reasonKey, reasonParams)}</Text>
      <Text variant="meta" style={styles.body}>
        {t("proposalReviewHint")}
      </Text>
      <View style={styles.actions}>
        <Stack>
          <Button
            label={t("proposalAccept")}
            onPress={onAccept}
            loading={busy}
            fullWidth
            testID="proposal-accept"
          />
          <Button
            label={t("proposalDismiss")}
            variant="secondary"
            onPress={onDismiss}
            disabled={busy}
            fullWidth
            testID="proposal-dismiss"
          />
        </Stack>
      </View>
    </Card>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    body: { marginTop: theme.spacing.sm },
    actions: { marginTop: theme.spacing.md },
  });
