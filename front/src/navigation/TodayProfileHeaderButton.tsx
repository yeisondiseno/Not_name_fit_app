// React
import { useMemo } from "react";
// React Native
import { Pressable, StyleSheet } from "react-native";
// Libraries
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Components
import { Icon } from "@/ui/Icon";
import { AppIcons } from "@/ui/icons";

// Utils
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { TodayStackParamList } from "@/navigation/types";

/** Stable headerRight for TodayHome — avoids navigation setOptions loops. */
export const TodayProfileHeaderButton = () => {
  const navigation = useNavigation<NativeStackNavigationProp<TodayStackParamList>>();
  const { t } = useTranslation("today");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("profileA11y")}
      onPress={() => navigation.navigate("Profile")}
      style={styles.avatar}
    >
      <Icon icon={AppIcons.profile} size={22} color={theme.colors.foreground} />
    </Pressable>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    avatar: {
      width: theme.layout.touchTarget,
      height: theme.layout.touchTarget,
      alignItems: "center",
      justifyContent: "center",
    },
  });