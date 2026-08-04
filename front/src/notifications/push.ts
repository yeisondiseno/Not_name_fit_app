import * as Device from "expo-device";
import * as Notifications from "expo-notifications";

import { updateNotificationPrefs } from "@/api/profileApi";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const registerPushTokenIfPossible = async (): Promise<string | null> => {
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
