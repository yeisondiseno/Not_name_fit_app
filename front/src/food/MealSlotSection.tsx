// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { RecipeOptionCard } from "@/food/RecipeOptionCard";
import { Button } from "@/ui/Button";
import { ListRow } from "@/ui/ListRow";
import { Text } from "@/ui/Text";
import { AppIcons } from "@/ui/icons";

// Utils
import { ingredientLabel, localized, recipeById, withoutIngredients } from "@/nutrition/meals/catalog";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { MealEntry, MealLog, MealOutcome, MealPrefs, MealsMode, MealSlot, Recipe } from "@/nutrition/meals/types";

// Constants
const STATUS_KEY: Record<MealOutcome, string> = {
  recipe: "meals.loggedRecipe",
  other: "meals.loggedOther",
  skipped: "meals.skipped",
};

type MealSlotSectionProps = {
  slot: MealSlot;
  mode: MealsMode;
  prefs: MealPrefs;
  recipes: Recipe[];
  log?: MealLog;
  yesterday?: MealLog;
  expanded: boolean;
  divider: boolean;
  onToggle: () => void;
  onLog: (entry: MealEntry) => void;
  onOpenRecipe: (id: string) => void;
  onSwap: (id: string) => void;
  onPicker: () => void;
};

/** Accordion section for one meal slot (UX §3.1). */
export const MealSlotSection = (props: MealSlotSectionProps) => {
  // Props
  const { slot, mode, prefs, recipes, log, yesterday, expanded, divider, onToggle, onLog, onOpenRecipe, onSwap, onPicker } = props;

  // Hooks
  const { t, i18n } = useTranslation("nutrition");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  // Values
  const lang = i18n.language;
  const describe = (entry: MealLog): string => {
    const recipe = entry.recipeId ? recipeById(entry.recipeId) : undefined;
    if (recipe) return localized(recipe.name, lang);
    return entry.ingredientCodes.map((code) => (code === "other" ? t("meals.pickOther") : ingredientLabel(code, lang))).join(", ");
  };
  const status = !mode.log
    ? undefined
    : log
      ? t(STATUS_KEY[log.outcome], { name: describe(log), items: describe(log) })
      : t("meals.pending");
  const repeat = yesterday && yesterday.outcome !== "skipped" ? yesterday : undefined;
  const shortfall = recipes.length < prefs.optionsPerMeal;

  return (
    <View>
      <ListRow
        icon={log?.outcome === "skipped" ? AppIcons.minus : AppIcons.nutrition}
        title={t(`meals.slot.${slot}`)}
        supporting={status}
        done={Boolean(log) && log?.outcome !== "skipped"}
        emphasized={expanded}
        expanded={expanded}
        divider={divider}
        onPress={onToggle}
        testID={`meal-slot-${slot}`}
      />
      {expanded ? (
        <View style={styles.body}>
          {recipes.map((recipe) => (
            <RecipeOptionCard
              key={recipe.id}
              recipe={recipe}
              without={withoutIngredients(recipe, prefs)}
              chosen={log?.recipeId === recipe.id}
              canLog={mode.log}
              onOpen={() => onOpenRecipe(recipe.id)}
              onAte={() => onLog({ outcome: "recipe", recipeId: recipe.id, ingredientCodes: [], plateMatch: null })}
              onSwap={() => onSwap(recipe.id)}
            />
          ))}
          {shortfall ? (
            <Text variant="meta" muted>
              {recipes.length === 0 ? t("meals.noOptions") : t("meals.fewOptions", { count: recipes.length })}
            </Text>
          ) : null}
          {mode.log ? (
            <View style={styles.quick}>
              {repeat ? (
                <Button
                  variant="ghost"
                  label={t("meals.sameAsYesterdayWith", { name: describe(repeat) })}
                  onPress={() => onLog({ outcome: repeat.outcome, recipeId: repeat.recipeId, ingredientCodes: repeat.ingredientCodes, plateMatch: repeat.plateMatch })}
                />
              ) : null}
              <Button variant="ghost" label={t("meals.somethingElse")} onPress={onPicker} testID={`meal-other-${slot}`} />
              <Button
                variant="ghost"
                label={t("meals.skipped")}
                onPress={() => onLog({ outcome: "skipped", recipeId: null, ingredientCodes: [], plateMatch: null })}
                testID={`meal-skip-${slot}`}
              />
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    body: { gap: theme.spacing.md, paddingHorizontal: theme.spacing.sm, paddingVertical: theme.spacing.md },
    quick: { flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm },
  });
