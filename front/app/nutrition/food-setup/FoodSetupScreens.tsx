// React
import { useState } from "react";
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
import { useSessionStore } from "@/stores/appStores";
import type { UserGoal } from "@/domain/types";

const GOALS: UserGoal[] = ["build_muscle", "recomposition", "fat_loss", "health", "performance"];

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
          onPress={() =>
            void persist({
              step: 2,
              values: { foods_excluded: excluded, other },
              nextStep: 3,
            }).then(() => goNext(true))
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
  const [glp1, setGlp1] = useState(false);
  const [bariatric, setBariatric] = useState(false);
  const [prescribed, setPrescribed] = useState(false);
  return (
    <ScreenScroll>
      <Stack>
        <Text variant="titleMd">{t("foodSetup.f3Title")}</Text>
        <Checkbox checked={glp1} onChange={setGlp1} label={t("foodSetup.f3.glp1")} />
        <Checkbox checked={bariatric} onChange={setBariatric} label={t("foodSetup.f3.bariatric")} />
        <Checkbox checked={prescribed} onChange={setPrescribed} label={t("foodSetup.f3.prescribed")} />
        <Button
          onPress={() =>
            void persist({
              step: 4,
              values: {
                condition_kind: [],
                weight_loss_medication: glp1,
                bariatric_surgery: bariatric,
                prescribed_diet: prescribed,
              },
              nextStep: FOOD_STEP_F4,
            }).then(() => goNext(true))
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
  const { persist, goNext } = useFoodSetup();
  const setSession = useSessionStore((s) => s.setSession);
  const [answers, setAnswers] = useState<Record<string, RowAnswer>>({});
  const [busy, setBusy] = useState(false);
  const setRow = (row: (typeof F4_ROWS)[number], value: RowAnswer) => {
    setAnswers((prev) => ({ ...prev, [row]: value }));
  };
  const canContinue = F4_ROWS.every((row) => answers[row] !== undefined);
  const handleContinue = async () => {
    if (!canContinue) {
      return;
    }
    setBusy(true);
    try {
      const now = new Date().toISOString();
      const flags = await completeFoodF4LocalFlags(answers);
      await persist({
        step: FOOD_STEP_F4,
        values: answers,
        nextStep: FOOD_STEP_F5,
        foodSetupCompletedAt: now,
        localFlags: flags,
      });
      setSession({ foodSetupCompletedAt: now, foodSetupStep: FOOD_STEP_F5 });
      goNext(true);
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

export const FoodSetupF5Screen = () => {
  const { t } = useTranslation("nutrition");
  const { persist, goNext } = useFoodSetup();
  const locked = useSessionStore((s) => s.foodSetupCompletedAt !== null);
  const handle = (enabled: boolean) =>
    void persist({
      step: FOOD_STEP_F5,
      values: { weight_tracking_enabled: enabled },
      nextStep: FOOD_STEP_F6,
    }).then(() => goNext(true));
  if (!locked) {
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
      setSession({ foodSetupStep: 8 });
    });
  return (
    <ScreenScroll>
      <Stack>
        <Text variant="titleMd">{t("foodSetup.f6Title")}</Text>
        <Text muted>{t("foodSetup.f6Intro")}</Text>
        <Button onPress={finish}>{t("foodSetup.f6.cta")}</Button>
      </Stack>
    </ScreenScroll>
  );
};

const styles = StyleSheet.create({
  rowLabel: { marginBottom: 8 },
  rowActions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});