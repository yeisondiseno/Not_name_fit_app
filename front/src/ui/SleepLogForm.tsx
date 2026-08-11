// React
import { useMemo } from "react";
// React Native
import { StyleSheet, View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Icon } from "@/ui/Icon";
import { Slider } from "@/ui/Slider";
import { TextField } from "@/ui/TextField";
import { AppIcons } from "@/ui/icons";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type SleepLogFormProps = {
  hours: string;
  quality: number;
  sawSunlight: boolean | null;
  onHoursChange: (value: string) => void;
  onQualityChange: (value: number) => void;
  onSawSunlightChange: (value: boolean | null) => void;
  onSubmit: () => void;
  loading?: boolean;
};

export const SleepLogForm = ({
  hours,
  quality,
  sawSunlight,
  onHoursChange,
  onQualityChange,
  onSawSunlightChange,
  onSubmit,
  loading,
}: SleepLogFormProps) => {
  const { t } = useTranslation(["sleep", "common"]);
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const sunlightOn = sawSunlight === true;

  return (
    <View style={styles.wrap}>
      <TextField
        label={t("hoursLabel")}
        value={hours}
        onChangeText={onHoursChange}
        keyboardType="decimal-pad"
      />
      <Slider
        label={t("qualityLabel")}
        min={1}
        max={5}
        value={quality}
        onChange={onQualityChange}
      />
      <Button
        label={t("sunlightQuestion")}
        variant={sunlightOn ? "primary" : "secondary"}
        accessibilityRole="switch"
        accessibilityState={{ checked: sunlightOn }}
        icon={
          sunlightOn ? (
            <Icon icon={AppIcons.check} size={16} color={theme.colors.onPrimary} />
          ) : undefined
        }
        onPress={() => onSawSunlightChange(sunlightOn ? false : true)}
        fullWidth
      />
      <Button label={t("common:save")} testID="sleep-save" onPress={onSubmit} loading={loading} fullWidth />
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrap: { gap: theme.spacing.lg },
  });
