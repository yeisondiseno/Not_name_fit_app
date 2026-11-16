// React
import { useState } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Text } from "@/ui/Text";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";

// Utils
import { patchSetupFood } from "@/api/setupApi";
import { deriveFoodBranches, f4CodesForStorage } from "@/food/foodBranches";
import { persistFoodFlags } from "@/food/foodFlags";
import { getActiveUser, updateUserProfile } from "@/repositories/userRepository";
import { useSessionStore } from "@/stores/appStores";
import { getCurrentScreening } from "@/screening/screeningStore";

const ROWS = ["E1", "E2", "E3", "E4"] as const;
type RowAnswer = "no" | "yes" | "prefer_not_to_say";

/** F4 safety screen (Slice 6). */
export const FoodSetupSafetyScreen = () => {
  const { t } = useTranslation("nutrition");
  const navigation = useNavigation();
  const setSession = useSessionStore((s) => s.setSession);
  const [answers, setAnswers] = useState<Record<string, RowAnswer>>({});
  const [busy, setBusy] = useState(false);

  const setRow = (row: (typeof ROWS)[number], value: RowAnswer) => {
    setAnswers((prev) => ({ ...prev, [row]: value }));
  };

  const canContinue = ROWS.every((row) => answers[row] !== undefined);

  const handleContinue = async (): Promise<void> => {
    if (!canContinue) {
      return;
    }
    setBusy(true);
    try {
      const user = await getActiveUser();
      if (!user) {
        return;
      }
      const now = new Date().toISOString();
      await patchSetupFood({ step: 2, values: { foods_excluded: [], other: false }, client_updated_at: now });
      await patchSetupFood({ step: 3, values: { meals_per_day: 3 }, client_updated_at: now });
      await patchSetupFood({
        step: 4,
        values: {
          condition_kind: [],
          weight_loss_medication: false,
          bariatric_surgery: false,
          prescribed_diet: false,
        },
        client_updated_at: now,
      });
      await patchSetupFood({ step: 5, values: answers, client_updated_at: now });

      const screening = await getCurrentScreening();
      const limited =
        screening?.effective_status === "limited" || screening?.status === "limited";
      const derived = deriveFoodBranches({
        f4_stored: f4CodesForStorage(answers),
        f3: {},
        screening_limited: limited,
        screening_obstetric: screening?.requires_obstetric_clearance === true,
      });
      await persistFoodFlags({
        foodSetupCompleted: true,
        edSignals: derived.training_flags.ed_signals,
        lowEaSignals: derived.training_flags.low_ea_signals,
        obstetricOrLactation: derived.training_flags.obstetric_or_lactation,
        clinicalExclusion: derived.training_flags.clinical_exclusion,
      });
      await updateUserProfile(user.id, {
        foodSetupStep: 6,
        foodSetupCompletedAt: now,
      });
      await patchSetupFood({
        step: 6,
        values: { weight_tracking_enabled: !derived.lock_sources.length },
        client_updated_at: now,
      });
      await patchSetupFood({ step: 7, values: { ack: true }, client_updated_at: now });
      await updateUserProfile(user.id, { foodSetupStep: 8 });
      setSession({ foodSetupStep: 8, foodSetupCompletedAt: now });
      navigation.goBack();
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenScroll>
      <Stack>
        <Text variant="titleMd" accessibilityRole="header">
          {t("foodSetup.f4Title")}
        </Text>
        <Text muted>{t("foodSetup.f4Intro")}</Text>
        {ROWS.map((row) => (
          <Card key={row}>
            <Text style={styles.rowLabel}>{t(`foodSetup.${row}`)}</Text>
            <View style={styles.rowActions}>
              {(["no", "yes", "prefer_not_to_say"] as const).map((opt) => (
                <Button
                  key={opt}
                  variant={answers[row] === opt ? "primary" : "secondary"}
                  onPress={() => setRow(row, opt)}
                >
                  {t(`foodSetup.answer.${opt}`)}
                </Button>
              ))}
            </View>
          </Card>
        ))}
        <Button disabled={!canContinue || busy} onPress={() => void handleContinue()}>
          {t("foodSetup.continue")}
        </Button>
      </Stack>
    </ScreenScroll>
  );
};

const styles = StyleSheet.create({
  rowLabel: { marginBottom: 8 },
  rowActions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});