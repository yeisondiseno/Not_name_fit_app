// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Card } from "@/ui/Card";
import { SwitchRow } from "@/ui/SwitchRow";
import { Text } from "@/ui/Text";
import { TimeStepper } from "@/ui/TimeStepper";
import { Stack } from "@/ui/layout/Stack";

type NotificationSettingsCardProps = {
  reminderEnabled: boolean;
  reminderTime: string;
  bandAlerts: boolean;
  onReminderEnabledChange: (value: boolean) => void;
  onReminderTimeChange: (value: string) => void;
  onBandAlertsChange: (value: boolean) => void;
};

export const NotificationSettingsCard = ({
  reminderEnabled,
  reminderTime,
  bandAlerts,
  onReminderEnabledChange,
  onReminderTimeChange,
  onBandAlertsChange,
}: NotificationSettingsCardProps) => {
  const { t } = useTranslation("profile");

  return (
    <Card>
      <Stack gap="md">
        <Text variant="h3" accessibilityRole="header">
          {t("notificationsSection")}
        </Text>
        <SwitchRow
          label={t("reminderEnabled")}
          supporting={t("reminderEnabledHint")}
          value={reminderEnabled}
          onValueChange={onReminderEnabledChange}
          testID="profile-reminder"
        />
        <TimeStepper
          label={t("reminderTime")}
          value={reminderTime}
          onChange={onReminderTimeChange}
          disabled={!reminderEnabled}
          decrementLabel={t("reminderEarlier")}
          incrementLabel={t("reminderLater")}
        />
        <SwitchRow
          label={t("bandAlerts")}
          supporting={t("bandAlertsHint")}
          value={bandAlerts}
          onValueChange={onBandAlertsChange}
          testID="profile-band-alerts"
        />
      </Stack>
    </Card>
  );
};
