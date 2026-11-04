// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { SegmentedControl } from "@/ui/SegmentedControl";
import { Text } from "@/ui/Text";
import { YesNoRow } from "@/ui/YesNoRow";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import { PAIN_AREA_IDS, type PainAreaId } from "@/pain/types";

type CheckinPainFieldsProps = {
  persistentArea: PainAreaId | null;
  onPersistentStill: () => void;
  onPersistentClear: () => void;
  painToday: boolean | null;
  onPainTodayChange: (value: boolean) => void;
  selectedArea: PainAreaId | null;
  onAreaChange: (area: PainAreaId) => void;
  showEvaluation: boolean;
  onDismissEvaluation: () => void;
};

export const CheckinPainFields = ({
  persistentArea,
  onPersistentStill,
  onPersistentClear,
  painToday,
  onPainTodayChange,
  selectedArea,
  onAreaChange,
  showEvaluation,
  onDismissEvaluation,
}: CheckinPainFieldsProps) => {
  const { t } = useTranslation(["checkin", "pain", "common"]);
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const areaOptions = useMemo(
    () =>
      PAIN_AREA_IDS.map((id) => ({
        value: id,
        label: t(`pain:area_${id}`),
      })),
    [t],
  );

  return (
    <View style={styles.wrap}>
      {persistentArea ? (
        <View style={styles.block}>
          <Text variant="labelLg" accessible={false}>
            {t("pain:persistentQuestion", { area: t(`pain:area_${persistentArea}`) })}
          </Text>
          <YesNoRow
            label={t("pain:persistentQuestion", { area: t(`pain:area_${persistentArea}`) })}
            value={null}
            yesLabel={t("pain:persistentYes")}
            noLabel={t("pain:persistentClear")}
            onChange={(value) => {
              if (value) {
                onPersistentStill();
              } else {
                onPersistentClear();
              }
            }}
          />
        </View>
      ) : null}

      <View style={styles.block}>
        <YesNoRow
          label={t("checkin:painQuestion")}
          value={painToday}
          yesLabel={t("common:yes")}
          noLabel={t("common:no")}
          unansweredLabel={t("checkin:unanswered")}
          onChange={onPainTodayChange}
          testID="checkin-pain-yesno"
        />
      </View>

      {painToday ? (
        <View style={styles.block}>
          <SegmentedControl
            vertical
            label={t("pain:areaPickerLabel")}
            value={selectedArea}
            onChange={onAreaChange}
            options={areaOptions}
          />
          {selectedArea ? (
            <Text variant="body" muted>
              {t(`pain:triage_${selectedArea}`)}
            </Text>
          ) : null}
        </View>
      ) : null}

      {showEvaluation ? (
        <View style={styles.block}>
          <Text variant="body">{t("pain:evaluationPrompt")}</Text>
          <Button label={t("pain:evaluationAck")} variant="secondary" onPress={onDismissEvaluation} />
        </View>
      ) : null}
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrap: { gap: theme.spacing.lg },
    block: { gap: theme.spacing.sm },
  });
