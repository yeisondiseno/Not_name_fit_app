// React
import { useMemo, useState } from "react";
// React Native
import { Pressable, StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Text } from "@/ui/Text";

// Utils
import { COMPLEMENTARY_EXERCISE_IDS } from "@/plan/complementaryExercises";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type ComplementaryChecklistProps = {
  busy?: boolean;
  onComplete: (state: "done" | "partial" | "skipped", items: { exercise_id: string; state: "done" | "skipped" }[]) => void;
};

export const ComplementaryChecklist = ({ busy, onComplete }: ComplementaryChecklistProps) => {
  const { t } = useTranslation(["today", "plan"]);
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [done, setDone] = useState<Record<string, boolean>>({});

  const toggle = (id: string): void => {
    setDone((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const items = COMPLEMENTARY_EXERCISE_IDS.map((exerciseId) => ({
    exercise_id: exerciseId,
    state: done[exerciseId] ? ("done" as const) : ("skipped" as const),
  }));
  const doneCount = items.filter((item) => item.state === "done").length;
  const state = doneCount === items.length ? "done" : doneCount > 0 ? "partial" : "skipped";

  return (
    <View style={styles.wrap}>
      {COMPLEMENTARY_EXERCISE_IDS.map((id) => (
        <Pressable
          key={id}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: Boolean(done[id]) }}
          onPress={() => toggle(id)}
          style={styles.row}
        >
          <Text variant="body">{t(id, { ns: "plan", defaultValue: id })}</Text>
          <Text variant="label">{done[id] ? t("routine.itemDone") : t("routine.itemTodo")}</Text>
        </Pressable>
      ))}
      <Button
        label={t("routine.saveComplementary")}
        disabled={busy}
        onPress={() => onComplete(state, items)}
      />
      <Button
        label={t("routine.skipComplementary")}
        variant="secondary"
        disabled={busy}
        onPress={() => onComplete("skipped", items)}
      />
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrap: { gap: theme.spacing.md },
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: theme.spacing.sm,
    },
  });