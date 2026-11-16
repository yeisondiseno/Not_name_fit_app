// React
import { useEffect, useState } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Checkbox } from "@/ui/Checkbox";
import { Text } from "@/ui/Text";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";

// Utils
import {
  completeFoodF4LocalFlags,
  persistFoodSetupWrite,
  useFoodSetup,
} from "@/setup/useFoodSetup";
import {
  FOOD_EXCLUDE_CODES,
  FOOD_STEP_F4,
  FOOD_STEP_F5,
  FOOD_STEP_F6,
} from "@/setup/foodSteps";
import { clearFoodPending, readFoodPending, saveFoodPending } from "@/food/foodPending";
import { readFoodFlags } from "@/food/foodFlags";
import { trackEvent } from "@/analytics/events";
import { getActiveUser } from "@/repositories/userRepository";
import { useSessionStore } from "@/stores/appStores";
import type { UserGoal } from "@/domain/types";

const GOALS: UserGoal[] = ["build_muscle", "recomposition", "fat_loss", "health", "performance"];
const CONDITION_KINDS = ["diabetes", "kidney", "heart", "lung", "digestive", "cancer", "other"] as const;

const F4_ROWS = ["E1", "E2", "E3", "E4"] as const;
type RowAnswer = "no" | "yes" | "prefer_not_to_say";

export const FoodSetupGoalScreen = () => {
  const { t } = useTranslation(["nutrition", "onboarding"]);
  const { goNext, persist } = useFoodSetup();
  const [goal, setGoal] = useState<UserGoal>("health");
  return (
    <ScreenScroll>
      <Stack>
        <Text variant="titleMd">{t("onboarding:goalTitle")}</Text>
        {GOALS.map((g) => (
          <Button key={g} variant={goal === g ? "primary" : "secondary"} onPress={() => setGoal(g)}>
            {t(`onboarding:goal.${g}`)}
          </Button>
        ))}
        <Button
          testID="food-setup-continue"
          onPress={() =>
            void persist({ step: 1, values: { goal }, nextStep: 2 }).then(() => goNext(true))
          }
        >
          {t("foodSetup.continue")}
        </Button>
      </Stack>
    </ScreenScroll>
  );
};

export const FoodSetupF1Screen = () => {
  const { t } = useTranslation("nutrition");
  const { goNext, persist } = useFoodSetup();
  const [excluded, setExcluded] = useState<string[]>([]);
  const [other, setOther] = useState(false);
  const toggle = (code: string) =>
    setExcluded((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));
  return (
    <ScreenScroll>
      <Stack>
        <Text variant="titleMd">{t("foodSetup.f1Title")}</Text>
        {FOOD_EXCLUDE_CODES.map((code) => (
          <Checkbox
            key={code}
            checked={excluded.includes(code)}
            onChange={() => toggle(code)}
            label={t(`foodSetup.exclude.${code}`)}
          />
        ))}
        <Checkbox checked={other} onChange={setOther} label={t("foodSetup.exclude.other")} />
        <Button
          testID="food-setup-continue"
          onPress={() =>
            void persist({
              step: 2,
              values: { foods_excluded: excluded, other },
              nextStep: 3,
            }).then(() => {
              trackEvent("setup_step_completed", { block: "food", step: "foods_meals" });
              goNext(true);
            })
          }
        >
          {t("foodSetup.continue")}
        </Button>
      </Stack>
    </ScreenScroll>
  );
};

export const FoodSetupF2Screen = () => {
  const { t } = useTranslation("nutrition");
  const { goNext, persist } = useFoodSetup();
  const [meals, setMeals] = useState(3);
  return (
    <ScreenScroll>
      <Stack>
        <Text variant="titleMd">{t("foodSetup.f2Title")}</Text>
        {[2, 3, 4, 5].map((n) => (
          <Button key={n} variant={meals === n ? "primary" : "secondary"} onPress={() => setMeals(n)}>
            {n}
          </Button>
        ))}
        <Button
          testID="food-setup-continue"
          onPress={() =>
            void persist({ step: 3, values: { meals_per_day: meals }, nextStep: 4 }).then(() =>
              goNext(true),
            )
          }
        >
          {t("foodSetup.continue")}
        </Button>
      </Stack>
    </ScreenScroll>
  );
};

export const FoodSetupF3Screen = () => {
  const { t } = useTranslation("nutrition");
  const { goNext, persist } = useFoodSetup();
  const [kinds, setKinds] = useState<string[]>([]);
  const [glp1, setGlp1] = useState(false);
  const [bariatric, setBariatric] = useState(false);
  const [prescribed, setPrescribed] = useState(false);
  const toggleKind = (code: string) =>
    setKinds((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));
  return (
    <ScreenScroll>
      <Stack>
        <Text variant="titleMd">{t("foodSetup.f3Title")}</Text>
        {CONDITION_KINDS.map((code) => (
          <Checkbox
            key={code}
            checked={kinds.includes(code)}
            onChange={() => toggleKind(code)}
            label={t(`foodSetup.f3.condition.${code}`)}
          />
        ))}
        <Checkbox checked={glp1} onChange={setGlp1} label={t("foodSetup.f3.glp1")} />
        <Checkbox checked={bariatric} onChange={setBariatric} label={t("foodSetup.f3.bariatric")} />
        <Checkbox checked={prescribed} onChange={setPrescribed} label={t("foodSetup.f3.prescribed")} />
        <Button
          testID="food-setup-continue"
          onPress={() =>
            void (async () => {
              const f3 = {
                condition_kind: kinds,
                weight_loss_medication: glp1,
                bariatric_surgery: bariatric,
                prescribed_diet: prescribed,
              };
              await saveFoodPending({ f3 });
              await persist({
                step: 4,
                values: f3,
                nextStep: FOOD_STEP_F4,
              });
              goNext(true);
            })()
          }
        >
          {t("foodSetup.continue")}
        </Button>
      </Stack>
    </ScreenScroll>
  );
};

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
        <Text variant="titleMd">{t("foodSetup.f4Title")}</Text>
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
                >
                  {t(`foodSetup.answer.${opt}`)}
                </Button>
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
                >
                  {t(`foodSetup.answer.${opt === "not_applicable" ? "not_applicable" : opt}`)}
                </Button>
              ))}
            </View>
          </Card>
        ) : null}
        <Button
          testID="food-setup-continue"
          disabled={!canContinue || busy}
          onPress={() => void handleContinue()}
        >
          {t("foodSetup.continue")}
        </Button>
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
        <Text variant="titleMd">{t("foodSetup.f5Title")}</Text>
        <Button onPress={() => handle(true)}>{t("foodSetup.f5.yes")}</Button>
        <Button variant="secondary" onPress={() => handle(false)}>
          {t("foodSetup.f5.no")}
        </Button>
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
        <Text variant="titleMd">{t("foodSetup.f6Title")}</Text>
        <Text muted>{t("foodSetup.f6Intro")}</Text>
        <Button testID="food-setup-continue" onPress={finish}>
          {t("foodSetup.f6.cta")}
        </Button>
      </Stack>
    </ScreenScroll>
  );
};

const styles = StyleSheet.create({
  rowLabel: { marginBottom: 8 },
  rowActions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});