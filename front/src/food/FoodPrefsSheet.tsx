// React
import { useMemo } from "react";
// React Native
import { ScrollView, StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { ChipMultiSelect } from "@/ui/ChipMultiSelect";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { Sheet } from "@/ui/Sheet";
import { Text } from "@/ui/Text";

// Utils
import { catalog, ingredientLabel, RESTRICTION_CODES } from "@/nutrition/meals/catalog";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { MealPrefs } from "@/nutrition/meals/types";

// Constants
const MEALS_PER_DAY = ["2", "3", "4", "5"] as const;
const OPTIONS = ["1", "2", "3"] as const;
const DISLIKE_GROUPS = ["protein", "starch", "produce", "fat"] as const;

type FoodPrefsSheetProps = {
  visible: boolean;
  firstRun: boolean;
  prefs: MealPrefs;
  onChange: (patch: Partial<MealPrefs>) => void;
  onDone: () => void;
};

/** Food preferences; every change saves and re-filters at once (UX §1.2, §3.5). */
export const FoodPrefsSheet = ({ visible, firstRun, prefs, onChange, onDone }: FoodPrefsSheetProps) => {
  // Hooks
  const { t, i18n } = useTranslation("nutrition");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  // Values
  const lang = i18n.language;
  // Codes already excluded by a restriction are not offered as dislikes.
  const excluded = prefs.restrictions.flatMap((code) => catalog.restrictions[code]?.excludes ?? []);
  const dislikeOptions = (group: string) =>
    Object.keys(catalog.ingredients)
      .filter((code) => catalog.ingredients[code]![0] === group && !excluded.includes(code))
      .map((code) => ({ value: code, label: ingredientLabel(code, lang) }));

  return (
    <Sheet visible={visible} onClose={onDone} title={t("meals.prefs.title")}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.group}>
          <Text variant="labelLg">{t("meals.prefs.options")}</Text>
          <SegmentedControl
            label={t("meals.prefs.options")}
            options={OPTIONS.map((value) => ({ value, label: value }))}
            value={String(prefs.optionsPerMeal) as (typeof OPTIONS)[number]}
            onChange={(value) => onChange({ optionsPerMeal: Number(value) })}
            testID="food-prefs-options"
          />
        </View>
        <View style={styles.group}>
          <Text variant="labelLg">{t("meals.prefs.mealsPerDay")}</Text>
          <SegmentedControl
            label={t("meals.prefs.mealsPerDay")}
            options={MEALS_PER_DAY.map((value) => ({ value, label: value === "5" ? "5+" : value }))}
            value={String(Math.min(prefs.mealsPerDay, 5)) as (typeof MEALS_PER_DAY)[number]}
            onChange={(value) => onChange({ mealsPerDay: Number(value) })}
          />
        </View>
        <View style={styles.group}>
          <Text variant="labelLg">{t("meals.prefs.restrictions")}</Text>
          <ChipMultiSelect
            options={RESTRICTION_CODES.map((code) => ({ value: code, label: t(`foodSetup.exclude.${code}`) }))}
            selected={prefs.restrictions}
            onChange={(restrictions) => onChange({ restrictions })}
          />
        </View>
        <View style={styles.group}>
          <Text variant="labelLg">{t("meals.prefs.dislikes")}</Text>
          <Text variant="meta" muted>
            {t("meals.prefs.dislikesHelper")}
          </Text>
          {DISLIKE_GROUPS.map((group) => (
            <ChipMultiSelect
              key={group}
              options={dislikeOptions(group)}
              selected={prefs.dislikes}
              onChange={(dislikes) => onChange({ dislikes })}
              testID={`food-prefs-dislikes-${group}`}
            />
          ))}
        </View>
        {prefs.hidden.length > 0 ? (
          <Button
            variant="ghost"
            label={t("meals.prefs.showHidden", { count: prefs.hidden.length })}
            onPress={() => onChange({ hidden: [] })}
          />
        ) : null}
      </ScrollView>
      <Button
        label={firstRun ? t("meals.seeOptions") : t("meals.prefs.done")}
        onPress={onDone}
        fullWidth
        testID="food-prefs-done"
      />
    </Sheet>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    body: { gap: theme.spacing.xl, paddingBottom: theme.spacing.lg },
    group: { gap: theme.spacing.sm },
  });
