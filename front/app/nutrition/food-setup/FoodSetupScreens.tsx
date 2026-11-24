// React
import { useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Checkbox } from "@/ui/Checkbox";
import { Text } from "@/ui/Text";
import { ScreenScroll } from "@/ui/layout/ScreenScroll";
import { Stack } from "@/ui/layout/Stack";

// Utils
import { useFoodSetup } from "@/setup/useFoodSetup";
import { FOOD_EXCLUDE_CODES, FOOD_STEP_F4 } from "@/setup/foodSteps";
import { saveFoodPending } from "@/food/foodPending";
import { trackEvent } from "@/analytics/events";
import { saveMealPrefs } from "@/repositories/mealLogRepository";
import { useSessionStore } from "@/stores/appStores";
import type { UserGoal } from "@/domain/types";

const GOALS: UserGoal[] = ["build_muscle", "recomposition", "fat_loss", "health", "performance"];
const CONDITION_KINDS = ["diabetes", "kidney", "heart", "lung", "digestive", "cancer", "other"] as const;

/** Food setup Goal, F1–F3. F4–F6 live in `FoodSetupSafetyScreens.tsx`. */
/** Keeps F1/F2 on the device too, so meal options filter offline (NC §3). */
const saveLocalPrefs = async (patch: { restrictions?: string[]; mealsPerDay?: number }): Promise<void> => {
  const userId = useSessionStore.getState().userId;
  if (userId) {
    await saveMealPrefs(userId, patch).catch(() => undefined);
  }
};

export const FoodSetupGoalScreen = () => {
  const { t } = useTranslation(["nutrition", "onboarding"]);
  const { goNext, persist } = useFoodSetup();
  const [goal, setGoal] = useState<UserGoal>("health");
  return (
    <ScreenScroll>
      <Stack>
        <Text variant="h2">{t("onboarding:goalTitle")}</Text>
        {GOALS.map((g) => (
          <Button
            key={g}
            variant={goal === g ? "primary" : "secondary"}
            onPress={() => setGoal(g)}
            label={t(`onboarding:goal.${g}`)}
          />
        ))}
        <Button
          testID="food-setup-continue"
          onPress={() =>
            void persist({ step: 1, values: { goal }, nextStep: 2 }).then(() => goNext(true))
          }
          label={t("foodSetup.continue")}
        />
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
        <Text variant="h2">{t("foodSetup.f1Title")}</Text>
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
            })
              .then(() => saveLocalPrefs({ restrictions: excluded }))
              .then(() => {
              trackEvent("setup_step_completed", { block: "food", step: "foods_meals" });
              goNext(true);
            })
          }
          label={t("foodSetup.continue")}
        />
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
        <Text variant="h2">{t("foodSetup.f2Title")}</Text>
        {[2, 3, 4, 5].map((n) => (
          <Button
            key={n}
            variant={meals === n ? "primary" : "secondary"}
            onPress={() => setMeals(n)}
            label={String(n)}
          />
        ))}
        <Button
          testID="food-setup-continue"
          onPress={() =>
            void persist({ step: 3, values: { meals_per_day: meals }, nextStep: 4 })
              .then(() => saveLocalPrefs({ mealsPerDay: meals }))
              .then(() => goNext(true))
          }
          label={t("foodSetup.continue")}
        />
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
        <Text variant="h2">{t("foodSetup.f3Title")}</Text>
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
          label={t("foodSetup.continue")}
        />
      </Stack>
    </ScreenScroll>
  );
};
