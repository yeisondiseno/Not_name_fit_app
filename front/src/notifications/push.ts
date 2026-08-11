import Constants, { ExecutionEnvironment } from "expo-constants";

import { updateNotificationPrefs } from "@/api/profileApi";

// Expo Go dropped remote push notification support in SDK 53. Merely importing
// expo-notifications throws on Android in Expo Go (module-scope side effect in
// DevicePushTokenAutoRegistration.fx.ts), so the module must never be required
// there — a runtime guard around usage sites is not enough.
const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

if (!isExpoGo) {
  void import("expo-notifications").then((Notifications) => {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  });
}

export const registerPushTokenIfPossible = async (): Promise<string | null> => {
  if (isExpoGo) {
    return null;
  }

  const [Device, Notifications] = await Promise.all([
    import("expo-device"),
    import("expo-notifications"),
  ]);

  if (!Device.isDevice) {
    return null;
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== "granted") {
    return null;
  }

  const token = (await Notifications.getExpoPushTokenAsync()).data;
  try {
    await updateNotificationPrefs({ expo_token: token });
  } catch {
    // Offline or unauthenticated — token will sync on next profile save
  }
  return token;
};
