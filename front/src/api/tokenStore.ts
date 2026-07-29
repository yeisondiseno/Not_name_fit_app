// Libraries
import * as SecureStore from "expo-secure-store";

const ACCESS_KEY = "auth.access_token";
const REFRESH_KEY = "auth.refresh_token";

export const saveTokens = async (access: string, refresh: string): Promise<void> => {
  await SecureStore.setItemAsync(ACCESS_KEY, access);
  await SecureStore.setItemAsync(REFRESH_KEY, refresh);
};

export const getAccessToken = async (): Promise<string | null> =>
  SecureStore.getItemAsync(ACCESS_KEY);

export const getRefreshToken = async (): Promise<string | null> =>
  SecureStore.getItemAsync(REFRESH_KEY);

export const clearTokens = async (): Promise<void> => {
  await SecureStore.deleteItemAsync(ACCESS_KEY);
  await SecureStore.deleteItemAsync(REFRESH_KEY);
};
