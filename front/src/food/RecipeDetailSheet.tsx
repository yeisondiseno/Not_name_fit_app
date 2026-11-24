// React
import { useMemo } from "react";
// React Native
import { ScrollView, StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Sheet } from "@/ui/Sheet";
import { Text } from "@/ui/Text";

// Utils
import { ingredientLabel, localized, withoutIngredients } from "@/nutrition/meals/catalog";
import { needsBoost, plateFor } from "@/nutrition/meals/plate";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { MealPrefs, MealsMode, MealSlot, Recipe } from "@/nutrition/meals/types";

// Constants
const PLATE_KEYS = ["protein", "veg", "carb", "fat"] as const;

type RecipeDetailSheetProps = {
  recipe: Recipe | null;
  slot: MealSlot;
  mode: MealsMode;
  prefs: MealPrefs;
  displayGrams: number | null;
  chosen: boolean;
  onClose: () => void;
  onAte: () => void;
  onSwap: () => void;
  onHide: () => void;
};

/** Recipe detail: portion in hands, household text, boost, ingredients (UX §3.3). */
export const RecipeDetailSheet = (props: RecipeDetailSheetProps) => {
  // Props
  const { recipe, slot, mode, prefs, displayGrams, chosen, onClose, onAte, onSwap, onHide } = props;

  // Hooks
  const { t, i18n } = useTranslation("nutrition");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  // Values
  const lang = i18n.language;
  const plate = recipe ? plateFor(recipe, slot, mode.plateGoal, displayGrams) : null;
  const without = recipe ? withoutIngredients(recipe, prefs) : [];
  const showPortions = mode.portions !== "none";

  return (
    <Sheet visible={recipe !== null} onClose={onClose} title={recipe ? localized(recipe.name, lang) : undefined}>
      {recipe && plate ? (
        <ScrollView contentContainerStyle={styles.body}>
          <Text variant="meta" muted>
            {t("meals.prep", { min: recipe.prep_min })}
          </Text>
          {showPortions ? (
            <View style={styles.section}>
              <Text variant="labelLg" accessibilityRole="header">
                {t("meals.yourPortion")}
              </Text>
              {PLATE_KEYS.map((key, index) =>
                plate[index]! > 0 ? (
                  <Text key={key}>
                    · {t(`meals.plate.${key}`, { count: plate[index], amount: plate[index]!.toLocaleString(lang) })}
                  </Text>
                ) : null,
              )}
              <Text muted>{localized(recipe.portion, lang)}</Text>
              {mode.portions === "hands" && needsBoost(plate) ? (
                <Text variant="meta">{t("meals.boost", { boost: localized(recipe.boost, lang) })}</Text>
              ) : null}
            </View>
          ) : null}
          <View style={styles.section}>
            <Text variant="labelLg" accessibilityRole="header">
              {t("meals.ingredients")}
            </Text>
            {recipe.ingredients.map((code) => {
              const label = ingredientLabel(code, lang);
              const text = without.includes(code)
                ? t("meals.without", { ingredient: label.toLowerCase() })
                : recipe.optional.includes(code)
                  ? `${label} (${t("meals.optional")})`
                  : label;
              return <Text key={code}>· {text}</Text>;
            })}
          </View>
          <View style={styles.section}>
            {mode.log && !chosen ? <Button label={t("meals.ateThis")} onPress={onAte} fullWidth /> : null}
            <Button label={t("meals.swap")} variant="secondary" onPress={onSwap} fullWidth />
            <Button label={t("meals.hide")} variant="ghost" onPress={onHide} fullWidth />
          </View>
        </ScrollView>
      ) : null}
    </Sheet>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    body: { gap: theme.spacing.lg, paddingBottom: theme.spacing.lg },
    section: { gap: theme.spacing.sm },
  });
