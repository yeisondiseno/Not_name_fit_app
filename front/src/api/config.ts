import { Platform } from "react-native";

const DEV_ANDROID_HOST = "10.0.2.2";
const DEV_DEFAULT = `http://${DEV_ANDROID_HOST}:8000`;

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  (Platform.OS === "android" ? DEV_DEFAULT : "http://localhost:8000");

export const API_PREFIX = "/api/v1";
