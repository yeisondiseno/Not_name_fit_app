// React
import { useMemo } from "react";
// React Native
import { Pressable, StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Text } from "@/ui/Text";

// Utils
import { ingredientLabel, localized } from "@/nutrition/meals/catalog";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { Recipe } from "@/nutrition/meals/types";

type RecipeOptionCardProps = {
  recipe: Recipe;
  without: string[];
  chosen: boolean;
  canLog: boolean;
  onOpen: () => void;
  onAte: () => void;
  onSwap: () => void;
};

/** One option: the title area opens the detail; actions sit beside it, never nested (TalkBack). */
export const RecipeOptionCard = ({ recipe, without, chosen, canLog, onOpen, onAte, onSwap }: RecipeOptionCardProps) => {
  // Hooks
  const { t, i18n } = useTranslation("nutrition");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  // Values
  const lang = i18n.language;
  const name = localized(recipe.name, lang);

  return (
    <View style={[styles.card, chosen ? styles.chosen : null]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${name}, ${t("meals.prep", { min: recipe.prep_min })}${chosen ? `, ${t("meals.chosen")}` : ""}`}
        onPress={onOpen}
        style={styles.title}
        testID={`meal-option-${recipe.id}`}
      >
        <Text variant="labelLg" accessible={false}>
          {name}
        </Text>
        <Text variant="meta" muted accessible={false}>
          {chosen ? `${t("meals.chosen")} · ` : ""}
          {t("meals.prep", { min: recipe.prep_min })}
        </Text>
        {without.map((code) => (
          <Text key={code} variant="meta" muted accessible={false}>
            {t("meals.without", { ingredient: ingredientLabel(code, lang).toLowerCase() })}
          </Text>
        ))}
      </Pressable>
      <View style={styles.actions}>
        {canLog && !chosen ? (
          <Button label={t("meals.ateThis")} variant="secondary" onPress={onAte} testID={`meal-ate-${recipe.id}`} />
        ) : null}
        <Button label={t("meals.swap")} variant="ghost" onPress={onSwap} />
      </View>
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    card: {
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
      gap: theme.spacing.sm,
    },
    chosen: { borderColor: theme.colors.success, borderWidth: 2 },
    title: { gap: theme.spacing.xs, minHeight: 48, justifyContent: "center" },
    actions: { flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm },
  });
