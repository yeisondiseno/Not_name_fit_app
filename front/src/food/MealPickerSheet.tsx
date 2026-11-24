// React
import { useMemo, useState } from "react";
// React Native
import { ScrollView, StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { ChipMultiSelect } from "@/ui/ChipMultiSelect";
import { Sheet } from "@/ui/Sheet";
import { Text } from "@/ui/Text";
import { TextField } from "@/ui/TextField";

// Utils
import { catalog, INGREDIENT_GROUPS, ingredientLabel, OTHER_CODE, searchIngredients } from "@/nutrition/meals/catalog";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type MealPickerSheetProps = {
  visible: boolean;
  frequent: string[];
  initial: string[];
  onClose: () => void;
  onSave: (codes: string[]) => void;
};

/** "Otra cosa": fixed catalog only, no free text (NC §2.4, UX §3.4). */
export const MealPickerSheet = ({ visible, frequent, initial, onClose, onSave }: MealPickerSheetProps) => {
  // Hooks
  const { t, i18n } = useTranslation("nutrition");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  // State
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>(initial);

  // Values
  const lang = i18n.language;
  const option = (code: string) => ({ value: code, label: code === OTHER_CODE ? t("meals.pickOther") : ingredientLabel(code, lang) });
  const matches = query.trim() ? searchIngredients(query, lang) : [];
  const byGroup = (group: string) => Object.keys(catalog.ingredients).filter((code) => catalog.ingredients[code]![0] === group);

  // Actions
  const close = (): void => {
    setQuery("");
    onClose();
  };

  return (
    <Sheet visible={visible} onClose={close} title={t("meals.pickTitle")} onShow={() => setSelected(initial)}>
      <TextField label={t("meals.pickSearch")} value={query} onChangeText={setQuery} testID="meal-picker-search" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
        {query.trim() ? (
          <View style={styles.group}>
            {matches.length === 0 ? <Text muted>{t("meals.pickNoMatch")}</Text> : null}
            <ChipMultiSelect options={[...matches, OTHER_CODE].map(option)} selected={selected} onChange={setSelected} />
          </View>
        ) : (
          <>
            {frequent.length > 0 ? (
              <View style={styles.group}>
                <Text variant="labelLg" accessibilityRole="header">
                  {t("meals.pickFrequent")}
                </Text>
                <ChipMultiSelect options={frequent.map(option)} selected={selected} onChange={setSelected} />
              </View>
            ) : null}
            {INGREDIENT_GROUPS.map((group) => (
              <View key={group} style={styles.group}>
                <Text variant="labelLg" accessibilityRole="header">
                  {t(`meals.group.${group}`)}
                </Text>
                <ChipMultiSelect options={byGroup(group).map(option)} selected={selected} onChange={setSelected} testID={`meal-picker-${group}`} />
              </View>
            ))}
            <ChipMultiSelect options={[option(OTHER_CODE)]} selected={selected} onChange={setSelected} />
          </>
        )}
      </ScrollView>
      <Button
        label={`${t("meals.pickSave")}${selected.length > 0 ? ` (${selected.length})` : ""}`}
        disabled={selected.length === 0}
        onPress={() => {
          onSave(selected);
          close();
        }}
        fullWidth
        testID="meal-picker-save"
      />
    </Sheet>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    body: { gap: theme.spacing.lg, paddingVertical: theme.spacing.md },
    group: { gap: theme.spacing.sm },
  });
