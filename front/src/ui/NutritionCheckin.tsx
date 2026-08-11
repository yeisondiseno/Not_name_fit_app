// React
import { useMemo } from "react";
// React Native
import { Pressable, StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type NutritionCheckinProps = {
  adherence: number;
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
  const { t } = useTranslation("nutrition");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const adherenceOptions = [
    { value: "1" as const, label: t("adherence1") },
    { value: "2" as const, label: t("adherence2") },
    { value: "3" as const, label: t("adherence3") },
  ];

  return (
    <View style={styles.wrap}>
      <Text variant="label">{t("adherenceLabel")}</Text>
      <SegmentedControl
        options={adherenceOptions}
        value={String(adherence) as "1" | "2" | "3"}
        onChange={(value) => onAdherenceChange(Number(value))}
      />
      <Text variant="label">{t("hydrationLabel")}</Text>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          onPress={() => onHydrationChange(true)}
          style={[styles.chip, hydration === true ? styles.chipActive : null]}
        >
          <Text variant="label">Sí / Yes</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => onHydrationChange(false)}
          style={[styles.chip, hydration === false ? styles.chipActive : null]}
        >
          <Text variant="label">No</Text>
        </Pressable>
      </View>
      <Text variant="meta" muted>
        {t("photoVoiceNotice")}
      </Text>
      <Button label={t("checkinTitle")} onPress={onSubmit} loading={loading} fullWidth />
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrap: { gap: theme.spacing.lg },
    row: { flexDirection: "row", gap: theme.spacing.sm },
    chip: {
      minHeight: theme.layout.touchTarget,
      paddingHorizontal: theme.spacing.lg,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    chipActive: {
      borderColor: theme.colors.secondaryOnSurface,
      backgroundColor: theme.colors.backgroundMuted,
    },
  });
