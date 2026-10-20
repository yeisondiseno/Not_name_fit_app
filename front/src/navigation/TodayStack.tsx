// React
import { useMemo } from "react";
// React Native
import { Pressable, StyleSheet } from "react-native";
// Libraries
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Components
import { Icon } from "@/ui/Icon";
import { AppIcons } from "@/ui/icons";

// Screens
import { CheckInScreen } from "@/app/today/CheckInScreen";
import { CoachScreen } from "@/app/coach/CoachScreen";
import { ProfileScreen } from "@/app/profile/ProfileScreen";
import { TodayScreen } from "@/app/today/TodayScreen";

// Utils
import { getCompactHeaderOptions } from "@/navigation/headerOptions";
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { TodayStackParamList } from "@/navigation/types";

const Stack = createNativeStackNavigator<TodayStackParamList>();

export const TodayStack = () => {
  const { t } = useTranslation("today");
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <Stack.Navigator screenOptions={getCompactHeaderOptions(theme)}>
      <Stack.Screen
        name="TodayHome"
        component={TodayScreen}
        options={({ navigation }) => ({
          title: t("title"),
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("profileA11y")}
              onPress={() => navigation.navigate("Profile")}
              style={styles.avatar}
            >
              <Icon icon={AppIcons.profile} size={22} color={theme.colors.foreground} />
            </Pressable>
          ),
        })}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: t("profileA11y") }}
      />
      <Stack.Screen name="Coach" component={CoachScreen} options={{ title: t("coachCta") }} />
      <Stack.Screen
        name="CheckIn"
        component={CheckInScreen}
        // The screen carries its own h1; an empty title avoids leaking the route name.
        options={{ presentation: "modal", title: "" }}
      />
    </Stack.Navigator>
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
