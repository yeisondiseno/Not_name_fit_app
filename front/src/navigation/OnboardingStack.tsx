// Libraries
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Screens
import { ConsentScreen } from "@/app/onboarding/ConsentScreen";
import { OnboardingStepsScreen } from "@/app/onboarding/OnboardingStepsScreen";
import { RegisterScreen } from "@/app/onboarding/RegisterScreen";
import { VerifyScreen } from "@/app/onboarding/VerifyScreen";
import { WelcomeScreen } from "@/app/onboarding/WelcomeScreen";

// Utils
import { getCompactHeaderOptions } from "@/navigation/headerOptions";
import { useTheme } from "@/ui/theme/ThemeProvider";

// Types
import type { OnboardingStackParamList } from "@/navigation/types";

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

export const OnboardingStack = () => {
  const theme = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        ...getCompactHeaderOptions(theme),
        // Screens carry their own h1; the header only holds the system back affordance.
        title: "",
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="Verify" component={VerifyScreen} />
      <Stack.Screen name="Consent" component={ConsentScreen} />
      <Stack.Screen name="OnboardingSteps" component={OnboardingStepsScreen} />
    </Stack.Navigator>
  );
};
