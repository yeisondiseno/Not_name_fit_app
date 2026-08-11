// React
import { useCallback, useEffect, useMemo, useState } from "react";
// React Native
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
// Libraries
import { useTranslation } from "react-i18next";

// Components
import { Button } from "@/ui/Button";
import { Text } from "@/ui/Text";

// Utils
import {
  fetchCoachMessages,
  sendCoachMessage,
  type CoachMessageDto,
} from "@/api/coachApi";
import { ApiError } from "@/api/client";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type CoachChatProps = {
  locale: string;
  isOffline: boolean;
};

export const CoachChat = ({ locale, isOffline }: CoachChatProps) => {
  const { t } = useTranslation("coach");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [messages, setMessages] = useState<CoachMessageDto[]>([]);
  const [input, setInput] = useState("");
  const [remaining, setRemaining] = useState<number | null>(null);
  const [capPerDay, setCapPerDay] = useState(15);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [capReached, setCapReached] = useState(false);

  const loadThread = useCallback(async () => {
    if (isOffline) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCoachMessages(locale);
      setMessages(data.messages);
      setRemaining(data.messages_remaining);
      setCapPerDay(data.cap_per_day);
      setCapReached(data.messages_remaining <= 0);
    } catch {
      setError(t("errorGeneric"));
    } finally {
      setLoading(false);
    }
  }, [isOffline, locale, t]);

  useEffect(() => {
    void loadThread();
  }, [loadThread]);

  const handleSend = async (): Promise<void> => {
    const trimmed = input.trim();
    if (!trimmed || isOffline || capReached || sending) {
      return;
    }
    setSending(true);
    setError(null);
    setInput("");
    const optimistic: CoachMessageDto = {
      id: `local-${Date.now()}`,
      role: "user",
      content: trimmed,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);
    try {
      const data = await sendCoachMessage(trimmed, locale);
      setMessages((prev) => [...prev.filter((m) => m.id !== optimistic.id), optimistic, data.message]);
      setRemaining(data.messages_remaining);
      setCapReached(data.messages_remaining <= 0);
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
      setInput(trimmed);
      if (err instanceof ApiError && err.status === 429) {
        setCapReached(true);
        setRemaining(0);
        setError(t("capReached"));
      } else {
        setError(t("errorGeneric"));
      }
    } finally {
      setSending(false);
    }
  };

  if (isOffline) {
    return (
      <View style={styles.offlineWrap}>
        <Text muted>{t("offline")}</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={80}
    >
      {remaining !== null ? (
        <Text variant="meta" muted style={styles.meta}>
          {capReached
            ? t("capReached")
            : t("messagesLeft", { count: remaining, defaultValue: `${remaining}/${capPerDay}` })}
        </Text>
      ) : null}
      {error ? (
        <Text variant="meta" style={styles.error}>
          {error}
        </Text>
      ) : null}
      <ScrollView contentContainerStyle={styles.thread} keyboardShouldPersistTaps="handled">
        {messages.length === 0 ? (
          <Text variant="h3" muted style={styles.empty}>
            {t("emptyTitle")}
          </Text>
        ) : (
          messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.bubble,
                message.role === "user" ? styles.userBubble : styles.assistantBubble,
              ]}
            >
              <Text style={message.role === "user" ? styles.userText : styles.assistantText}>
                {message.content}
              </Text>
            </View>
          ))
        )}
        {sending ? (
          <View style={styles.center}>
            <Text variant="meta" muted>
              {t("thinking")}
            </Text>
          </View>
        ) : null}
      </ScrollView>
      <View style={styles.composer}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder={t("inputPlaceholder")}
          placeholderTextColor={theme.colors.foregroundFaint}
          editable={!capReached && !sending}
          multiline
        />
        <Button
          label={t("send")}
          onPress={() => void handleSend()}
          disabled={capReached || !input.trim()}
          loading={sending}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    flex: { flex: 1 },
    center: { padding: theme.spacing.lg, alignItems: "center" },
    offlineWrap: { padding: theme.spacing.lg },
    meta: { paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.sm },
    error: { color: theme.colors.danger, paddingHorizontal: theme.spacing.lg },
    thread: {
      paddingHorizontal: theme.spacing.lg,
      paddingBottom: theme.spacing.lg,
      gap: theme.spacing.md,
    },
    empty: { textAlign: "center", paddingVertical: theme.spacing["2xl"] },
    bubble: {
      maxWidth: "88%",
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
    },
    userBubble: {
      alignSelf: "flex-end",
      backgroundColor: theme.colors.primary,
    },
    assistantBubble: {
      alignSelf: "flex-start",
      backgroundColor: theme.colors.backgroundMuted,
      borderWidth: 1,
      borderColor: theme.colors.secondary,
    },
    userText: { color: theme.colors.onPrimary },
    assistantText: { color: theme.colors.foreground },
    composer: {
      flexDirection: "row",
      alignItems: "flex-end",
      gap: theme.spacing.sm,
      padding: theme.spacing.lg,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      backgroundColor: theme.colors.card,
    },
    input: {
      flex: 1,
      minHeight: theme.layout.touchTarget,
      maxHeight: 120,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      fontFamily: theme.typography.body.fontFamily,
      fontSize: theme.typography.body.fontSize,
      color: theme.colors.foreground,
    },
  });
