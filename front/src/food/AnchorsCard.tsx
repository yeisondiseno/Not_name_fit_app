// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Card } from "@/ui/Card";
import { Text } from "@/ui/Text";

// Types
import type { AnchorResult } from "@/nutrition/types";

type AnchorsCardProps = {
  anchors: AnchorResult | null;
  hasProfile: boolean;
};

/** Protein anchor, habit anchors and weight-rate band, plus the plate guide (moved out of FoodScreen). */
export const AnchorsCard = ({ anchors, hasProfile }: AnchorsCardProps) => {
  // Hooks
  const { t } = useTranslation("nutrition");

  if (!anchors || !hasProfile || anchors.guardrails.anchors_hidden) {
    const referral = hasProfile ? anchors?.guardrails.referral_copy_key : null;
    return (
      <Card>
        <Text muted>{referral ? t(referral) : t("anchorsProfileMissing")}</Text>
      </Card>
    );
  }

  return (
    <Card>
      <Text variant="labelLg" accessibilityRole="header">
        {t("nutrition.anchorsTitle", { phase: t(anchors.phase_key) })}
      </Text>
      <Text style={styles.block}>
        {anchors.protein.hidden
          ? t(anchors.protein.context_key)
          : t(anchors.protein.context_key, { grams: anchors.protein.display_grams_per_meal })}
      </Text>
      <Text muted style={styles.block}>
        {t("meals.plateGuide")}
      </Text>
      <View style={styles.anchorList}>
        {anchors.anchors.map((item) => (
          <Text key={item.id} variant="meta">
            · {t(item.copy_key)}
          </Text>
        ))}
      </View>
      {anchors.weight_rate.enabled && !anchors.guardrails.weight_rate_hidden ? (
        <Text variant="meta" style={styles.block}>
          {t("nutrition.weightRateBand", { min: anchors.weight_rate.pct_min, max: anchors.weight_rate.pct_max })}
        </Text>
      ) : null}
    </Card>
  );
};

const styles = StyleSheet.create({
  block: { marginTop: 8 },
  anchorList: { marginTop: 8, gap: 4 },
});
