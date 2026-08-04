// React
import { useEffect, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Stack } from "@/ui/layout/Stack";
import { Text } from "@/ui/Text";
import { TextField } from "@/ui/TextField";

// Utils
import { trackEvent } from "@/analytics/index";
import { getDatabase } from "@/db/database";

const PROMPT_AFTER_DAYS = 7;
const DISMISS_KEY = "profile_prompt.dismissed";

type Props = Readonly<{
  accountCreatedAt: string;
}>;

export const ProgressiveProfilingPrompt = ({ accountCreatedAt }: Props) => {
  const { t } = useTranslation("profile");
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState("");

  useEffect(() => {
    void (async () => {
      const db = await getDatabase();
      const dismissed = await db.getFirstAsync<{ value: string }>(
        "SELECT value FROM sync_metadata WHERE key = ?;",
        [DISMISS_KEY],
      );
      if (dismissed?.value === "1") {
        return;
      }
      const created = new Date(accountCreatedAt).getTime();
      const days = (Date.now() - created) / (1000 * 60 * 60 * 24);
      if (days >= PROMPT_AFTER_DAYS) {
        setVisible(true);
        trackEvent("profile_prompt_shown");
      }
    })();
  }, [accountCreatedAt]);

  const dismiss = async (): Promise<void> => {
    const db = await getDatabase();
    await db.runAsync("INSERT OR REPLACE INTO sync_metadata (key, value) VALUES (?, ?);", [
      DISMISS_KEY,
      "1",
    ]);
    setVisible(false);
  };

  if (!visible) {
    return null;
  }

  return (
    <Card>
      <Stack gap="md">
        <Text variant="h3">{t("profilingTitle")}</Text>
        <Text muted>{t("profilingBody")}</Text>
        <TextField label={t("displayName")} value={name} onChangeText={setName} />
        <Button label={t("profilingSkip")} variant="secondary" onPress={() => void dismiss()} fullWidth />
      </Stack>
    </Card>
  );
};
