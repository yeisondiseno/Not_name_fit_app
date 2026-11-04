// React
import { useMemo, type ReactNode } from "react";
// React Native
import {
  Modal,
  Pressable,
  StyleSheet,
  View,
  type ModalProps,
} from "react-native";
// Libraries
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Components
import { Text } from "@/ui/Text";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

type SheetProps = ModalProps & {
  title?: string;
  onClose: () => void;
  children: ReactNode;
};

export const Sheet = ({ title, onClose, children, visible, ...rest }: SheetProps) => {
  const { t } = useTranslation("common");
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => makeStyles(theme, insets.bottom), [theme, insets.bottom]);

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose} {...rest}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel={t("close")} />
      <View style={styles.sheet} accessibilityViewIsModal>
        <View style={styles.handle} accessible={false} importantForAccessibility="no" />
        {title ? (
          <Text variant="h3" accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
        ) : null}
        {children}
      </View>
    </Modal>
  );
};

const makeStyles = (theme: Theme, bottomInset: number) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.4)",
    },
    sheet: {
      backgroundColor: theme.colors.card,
      borderTopLeftRadius: theme.radius.xl,
      borderTopRightRadius: theme.radius.xl,
      paddingHorizontal: theme.layout.screenPaddingH,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing["2xl"] + bottomInset,
      maxHeight: "85%",
    },
    handle: {
      alignSelf: "center",
      width: 40,
      height: 4,
      borderRadius: theme.radius.pill,
      backgroundColor: theme.colors.borderStrong,
      marginBottom: theme.spacing.lg,
    },
    title: { marginBottom: theme.spacing.lg },
  });
