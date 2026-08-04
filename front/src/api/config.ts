import { Platform } from "react-native";

const DEV_ANDROID_HOST = "10.0.2.2";
const DEV_DEFAULT = `http://${DEV_ANDROID_HOST}:8000`;

const configured = process.env.EXPO_PUBLIC_API_URL;
const fallback = Platform.OS === "android" ? DEV_DEFAULT : "http://localhost:8000";
const resolved = configured ?? fallback;

if (!__DEV__ && !resolved.startsWith("https://")) {
  throw new Error("EXPO_PUBLIC_API_URL must use HTTPS in production builds");
}

export const API_BASE_URL = resolved;
export const API_PREFIX = "/api/v1";
