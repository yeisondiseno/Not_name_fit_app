// Libraries
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Screens
import { IdentifyScreen } from "@/app/onboarding/IdentifyScreen";
import { VerifyScreen } from "@/app/onboarding/VerifyScreen";
import { WelcomeScreen } from "@/app/onboarding/WelcomeScreen";

// Utils
import { getCompactHeaderOptions } from "@/navigation/headerOptions";
import { useTheme } from "@/ui/theme/ThemeProvider";

// Types
import type { AuthStackParamList } from "@/navigation/types";

const Stack = createNativeStackNavigator<AuthStackParamList>();

export const AuthStack = () => {
  const theme = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        ...getCompactHeaderOptions(theme),
        title: "",
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Identify" component={IdentifyScreen} />
      <Stack.Screen name="Verify" component={VerifyScreen} />
    </Stack.Navigator>
  );
};
