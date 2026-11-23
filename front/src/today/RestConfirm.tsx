// React
// React Native
import { View } from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Text } from "@/ui/Text";

type RestConfirmProps = {
  busy?: boolean;
  onConfirm: () => void;
};

export const RestConfirm = ({ busy, onConfirm }: RestConfirmProps) => {
  const { t } = useTranslation("today");
  return (
    <View>
      <Text variant="body">{t("routine.restBody")}</Text>
      <Button
        label={t("routine.restCta")}
        onPress={onConfirm}
        disabled={busy}
        style={{ marginTop: 16 }}
      />
    </View>
  );
};