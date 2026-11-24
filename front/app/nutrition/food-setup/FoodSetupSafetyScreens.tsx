// React
import { useEffect, useState } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Text } from "@/ui/Text";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";

// Utils
import { completeFoodF4LocalFlags, useFoodSetup } from "@/setup/useFoodSetup";
import { FOOD_STEP_F4, FOOD_STEP_F5, FOOD_STEP_F6 } from "@/setup/foodSteps";
import { clearFoodPending, saveFoodPending } from "@/food/foodPending";
import { readFoodFlags } from "@/food/foodFlags";
import { trackEvent } from "@/analytics/events";
import { getActiveUser } from "@/repositories/userRepository";
import { useSessionStore } from "@/stores/appStores";

const F4_ROWS = ["E1", "E2", "E3", "E4"] as const;
type RowAnswer = "no" | "yes" | "prefer_not_to_say";

/** Food setup F4–F6 (safety screens and finish). */
export const FoodSetupF4Screen = () => {
  const { t } = useTranslation("nutrition");
  const { persist, goToStep } = useFoodSetup();
  const setSession = useSessionStore((s) => s.setSession);
  const [answers, setAnswers] = useState<Record<string, RowAnswer>>({});
  const [showP1, setShowP1] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void getActiveUser().then((user) => {
      if (!user?.profileJson) {
        return;
      }
      try {
        const raw = JSON.parse(user.profileJson) as { sex?: string };
        setShowP1(raw.sex === "female");
      } catch {
        setShowP1(false);
      }
    });
  }, []);

  const setRow = (row: string, value: RowAnswer) => {
    setAnswers((prev) => ({ ...prev, [row]: value }));
  };
  const requiredRows = showP1 ? [...F4_ROWS, "P1"] : [...F4_ROWS];
  const canContinue = requiredRows.every((row) => answers[row] !== undefined);
  const handleContinue = async () => {
    if (!canContinue) {
      return;
    }
    setBusy(true);
    try {
      const now = new Date().toISOString();
      await saveFoodPending({ f4: answers });
      const flags = await completeFoodF4LocalFlags(answers);
      const skipWeight =
        flags.edSignals || flags.lowEaSignals || flags.obstetricOrLactation;
      await persist({
        step: FOOD_STEP_F4,
        values: answers,
        nextStep: skipWeight ? FOOD_STEP_F6 : FOOD_STEP_F5,
        foodSetupCompletedAt: now,
        localFlags: flags,
      });
      trackEvent("setup_step_completed", { block: "food", step: "safety_screens_done" });
      if (skipWeight) {
        trackEvent("setup_step_completed", { block: "food", step: FOOD_STEP_F5 });
      }
      await clearFoodPending();
      setSession({
        foodSetupCompletedAt: now,
        foodSetupStep: skipWeight ? FOOD_STEP_F6 : FOOD_STEP_F5,
      });
      goToStep(skipWeight ? FOOD_STEP_F6 : FOOD_STEP_F5, true);
    } finally {
      setBusy(false);
    }
  };
  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h2">{t("foodSetup.f4Title")}</Text>
        <Text muted>{t("foodSetup.f4Intro")}</Text>
        {F4_ROWS.map((row) => (
          <Card key={row}>
            <Text style={styles.rowLabel}>{t(`foodSetup.${row}`)}</Text>
            <View style={styles.rowActions}>
              {(["no", "yes", "prefer_not_to_say"] as const).map((opt) => (
                <Button
                  key={opt}
                  variant={answers[row] === opt ? "primary" : "secondary"}
                  testID={opt === "no" ? `food-setup-f4-no-${row}` : undefined}
                  onPress={() => setRow(row, opt)}
                  label={t(`foodSetup.answer.${opt}`)}
                />
              ))}
            </View>
          </Card>
        ))}
        {showP1 ? (
          <Card>
            <Text style={styles.rowLabel}>{t("foodSetup.P1")}</Text>
            <View style={styles.rowActions}>
              {(["no", "yes", "not_applicable"] as const).map((opt) => (
                <Button
                  key={opt}
                  variant={answers.P1 === opt ? "primary" : "secondary"}
                  onPress={() => setRow("P1", opt === "not_applicable" ? "no" : opt)}
                  label={t(`foodSetup.answer.${opt === "not_applicable" ? "not_applicable" : opt}`)}
                />
              ))}
            </View>
          </Card>
        ) : null}
        <Button
          testID="food-setup-continue"
          disabled={!canContinue || busy}
          onPress={() => void handleContinue()}
          label={t("foodSetup.continue")}
        />
      </Stack>
    </ScreenScroll>
  );
};

export const FoodSetupF5Screen = () => {
  const { t } = useTranslation("nutrition");
  const { persist, goToStep } = useFoodSetup();
  const completedAt = useSessionStore((s) => s.foodSetupCompletedAt);
  const [trackingLocked, setTrackingLocked] = useState<boolean | null>(null);

  useEffect(() => {
    void readFoodFlags(completedAt).then((flags) => {
      const locked =
        flags.edSignals || flags.lowEaSignals || flags.obstetricOrLactation || flags.clinicalExclusion;
      setTrackingLocked(locked);
      const atF5 = (useSessionStore.getState().foodSetupStep ?? 0) === FOOD_STEP_F5;
      if (locked && completedAt && atF5) {
        trackEvent("setup_step_completed", { block: "food", step: FOOD_STEP_F5 });
        goToStep(FOOD_STEP_F6, true);
      }
    });
  }, [completedAt, goToStep]);

  const handle = (enabled: boolean) =>
    void persist({
      step: FOOD_STEP_F5,
      values: { weight_tracking_enabled: enabled },
      nextStep: FOOD_STEP_F6,
    }).then(() => {
      trackEvent("setup_step_completed", { block: "food", step: FOOD_STEP_F5 });
      goToStep(FOOD_STEP_F6, true);
    });

  if (!completedAt || trackingLocked === null || trackingLocked) {
    return null;
  }
  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h2">{t("foodSetup.f5Title")}</Text>
        <Button onPress={() => handle(true)} label={t("foodSetup.f5.yes")} />
        <Button variant="secondary" onPress={() => handle(false)} label={t("foodSetup.f5.no")} />
      </Stack>
    </ScreenScroll>
  );
};

export const FoodSetupF6Screen = () => {
  const { t } = useTranslation("nutrition");
  const { persist } = useFoodSetup();
  const setSession = useSessionStore((s) => s.setSession);
  const finish = () =>
    void persist({ step: FOOD_STEP_F6, values: { ack: true }, nextStep: 8 }).then(() => {
      trackEvent("setup_step_completed", { block: "food", step: "anchors_shown" });
      trackEvent("setup_completed", { block: "food" });
      setSession({ foodSetupStep: 8 });
    });
  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h2">{t("foodSetup.f6Title")}</Text>
        <Text muted>{t("foodSetup.f6Intro")}</Text>
        <Button testID="food-setup-continue" onPress={finish} label={t("foodSetup.f6.cta")} />
      </Stack>
    </ScreenScroll>
  );
};

const styles = StyleSheet.create({
  rowLabel: { marginBottom: 8 },
  rowActions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
