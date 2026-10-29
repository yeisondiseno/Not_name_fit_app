// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type NutritionCheckinProps = {
  adherence: number | null;
  hydration: boolean | null;
  onAdherenceChange: (value: number) => void;
  onHydrationChange: (value: boolean) => void;
  onSubmit: () => void;
  loading?: boolean;
};

export const NutritionCheckin = ({
  adherence,
  hydration,
  onAdherenceChange,
  onHydrationChange,
  onSubmit,
  loading,
}: NutritionCheckinProps) => {
  const { t } = useTranslation(["nutrition", "common"]);
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const adherenceOptions = [
    { value: "1" as const, label: t("adherence1") },
    { value: "2" as const, label: t("adherence2") },
    { value: "3" as const, label: t("adherence3") },
  ];

  const hydrationOptions = [
    { value: "yes" as const, label: t("common:yes") },
    { value: "no" as const, label: t("common:no") },
  ];
  const hydrationValue = hydration === null ? null : hydration ? "yes" : "no";
  const canSubmit = adherence !== null && hydration !== null;
  const submitHint =
    adherence === null
      ? t("submitHintAdherence")
      : hydration === null
        ? t("submitHintHydration")
        : undefined;

  return (
    <View style={styles.wrap}>
      <Text variant="h3" accessibilityRole="header">
        {t("checkinTitle")}
      </Text>
      <Text variant="labelLg" accessible={false}>
        {t("adherenceLabel")}
      </Text>
      <SegmentedControl
        label={t("adherenceLabel")}
        options={adherenceOptions}
        value={adherence === null ? null : (String(adherence) as "1" | "2" | "3")}
        onChange={(value) => onAdherenceChange(Number(value))}
        vertical
      />
      <Text variant="labelLg" accessible={false}>
        {t("hydrationLabel")}
      </Text>
      <SegmentedControl
        label={t("hydrationLabel")}
        options={hydrationOptions}
        value={hydrationValue}
        onChange={(value) => onHydrationChange(value === "yes")}
      />
      <Text variant="meta" muted>
        {t("photoVoiceNotice")}
      </Text>
      <Button
        label={t("common:save")}
        testID="nutrition-save"
        onPress={onSubmit}
        loading={loading}
        disabled={!canSubmit}
        keepAccessible={Boolean(submitHint)}
        accessibilityHint={submitHint}
        fullWidth
      />
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrap: { gap: theme.spacing.lg },
  });
