// Libraries
import {
  Inter_400Regular,
  Inter_600SemiBold,
} from "@expo-google-fonts/inter";
import {
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { useFonts } from "expo-font";

// Types
import type { FontFamilies } from "./typography";

export const fontAssets = {
  Inter_400Regular,
  Inter_600SemiBold,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
};

export const useAppFonts = (): { loaded: boolean; families: FontFamilies } => {
  const [loaded] = useFonts(fontAssets);

  const families: FontFamilies = {
    display: "PlusJakartaSans_700Bold",
    displaySemi: "PlusJakartaSans_600SemiBold",
    body: "Inter_400Regular",
    bodySemi: "Inter_600SemiBold",
  };

  return { loaded, families };
};
