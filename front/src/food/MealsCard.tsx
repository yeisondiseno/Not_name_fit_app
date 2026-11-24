// React
import { useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { FoodPrefsSheet } from "@/food/FoodPrefsSheet";
import { MealPickerSheet } from "@/food/MealPickerSheet";
import { MealSlotSection } from "@/food/MealSlotSection";
import { RecipeDetailSheet } from "@/food/RecipeDetailSheet";
import { Card } from "@/ui/Card";
import { ListRow } from "@/ui/ListRow";
import { Skeleton } from "@/ui/Skeleton";
import { Text } from "@/ui/Text";
import { AppIcons } from "@/ui/icons";

// Hooks
import { useMealDay } from "@/food/useMealDay";

// Utils
import { recipeById } from "@/nutrition/meals/catalog";
import { plateMatch } from "@/nutrition/meals/plate";

// Types
import type { MealsMode, MealSlot, Recipe } from "@/nutrition/meals/types";

type MealsCardProps = {
  userId: string | null;
  mode: MealsMode;
  displayGrams: number | null;
  onDayChanged: () => void;
};

/** "Tus comidas de hoy": weekly options per slot, one-tap log, preferences (UX §1.1, §3.1). */
export const MealsCard = ({ userId, mode, displayGrams, onDayChanged }: MealsCardProps) => {
  // Hooks
  const { t } = useTranslation("nutrition");
  const meals = useMealDay(userId, mode, onDayChanged);

  // State
  /** `undefined` = auto: the first slot with nothing logged is open. */
  const [openSlot, setOpenSlot] = useState<MealSlot | null | undefined>(undefined);
  const [detail, setDetail] = useState<{ slot: MealSlot; id: string } | null>(null);
  const [pickerSlot, setPickerSlot] = useState<MealSlot | null>(null);
  const [prefsOpen, setPrefsOpen] = useState(false);

  // Values
  const { prefs, weekSet, slots, todayLogs } = meals;
  if (!meals.loaded || !prefs || !weekSet) {
    return (
      <Card>
        <Skeleton height={64} />
      </Card>
    );
  }
  const autoSlot = mode.log ? slots.find((slot) => !todayLogs[slot]) : undefined;
  const expanded = openSlot === undefined ? autoSlot : openSlot;
  const recipesFor = (slot: MealSlot): Recipe[] =>
    (weekSet.slots[slot]?.shown ?? []).map(recipeById).filter((r): r is Recipe => r !== undefined);
  const firstRun = !prefs.confirmed;

  // Actions
  const log = (slot: MealSlot, entry: Parameters<typeof meals.logMeal>[1]): void => {
    meals.logMeal(slot, entry);
    setOpenSlot(undefined);
  };
  const swap = (slot: MealSlot, id: string): void => void meals.swap(slot, id);

  return (
    <Card>
      <Text variant="h3" accessibilityRole="header">
        {mode.options === "ideas" ? t("meals.ideasTitle") : t("meals.todayTitle")}
      </Text>
      <Text variant="meta" muted>
        {t("meals.refresh")}
      </Text>
      {slots.map((slot, index) => (
        <MealSlotSection
          key={slot}
          slot={slot}
          mode={mode}
          prefs={prefs}
          recipes={recipesFor(slot)}
          log={mode.log ? todayLogs[slot] : undefined}
          yesterday={meals.yesterdayLogs[slot]}
          expanded={expanded === slot}
          divider={index > 0}
          onToggle={() => setOpenSlot(expanded === slot ? null : slot)}
          onLog={(entry) => log(slot, entry)}
          onOpenRecipe={(id) => setDetail({ slot, id })}
          onSwap={(id) => swap(slot, id)}
          onPicker={() => setPickerSlot(slot)}
        />
      ))}
      <ListRow icon={AppIcons.profile} title={t("meals.prefs.title")} divider onPress={() => setPrefsOpen(true)} testID="food-prefs-open" />

      <RecipeDetailSheet
        recipe={detail ? (recipeById(detail.id) ?? null) : null}
        slot={detail?.slot ?? "lunch"}
        mode={mode}
        prefs={prefs}
        displayGrams={displayGrams}
        chosen={detail ? todayLogs[detail.slot]?.recipeId === detail.id : false}
        onClose={() => setDetail(null)}
        onAte={() => {
          if (detail) log(detail.slot, { outcome: "recipe", recipeId: detail.id, ingredientCodes: [], plateMatch: null });
          setDetail(null);
        }}
        onSwap={() => {
          if (detail) swap(detail.slot, detail.id);
          setDetail(null);
        }}
        onHide={() => {
          if (detail) meals.hide(detail.id);
          setDetail(null);
        }}
      />
      <MealPickerSheet
        visible={pickerSlot !== null}
        frequent={meals.frequent}
        initial={pickerSlot && todayLogs[pickerSlot]?.outcome === "other" ? todayLogs[pickerSlot]!.ingredientCodes : []}
        onClose={() => setPickerSlot(null)}
        onSave={(codes) => {
          if (pickerSlot) log(pickerSlot, { outcome: "other", recipeId: null, ingredientCodes: codes, plateMatch: plateMatch(codes, pickerSlot) });
        }}
      />
      <FoodPrefsSheet
        visible={prefsOpen || firstRun}
        firstRun={firstRun}
        prefs={prefs}
        onChange={(patch) => void meals.updatePrefs(patch)}
        onDone={() => {
          setPrefsOpen(false);
          if (firstRun) void meals.updatePrefs({ confirmed: true });
        }}
      />
    </Card>
  );
};
