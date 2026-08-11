// React Native
import type { StyleProp, ViewStyle } from "react-native";
// Libraries
import { Lineicons } from "@lineiconshq/react-native-lineicons";
import type { IconData } from "@lineiconshq/free-icons";

// Utils
import { useTheme } from "@/ui/theme/ThemeProvider";

// Types (module-local)
type IconProps = {
  icon: IconData;
  size?: number;
  color?: string;
  strokeWidth?: number;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export const Icon = ({
  icon,
  size = 24,
  color,
  strokeWidth = 1.5,
  style,
  accessibilityLabel,
}: IconProps) => {
  const theme = useTheme();

  return (
    <Lineicons
      icon={icon}
      size={size}
      color={color ?? theme.colors.foreground}
      strokeWidth={strokeWidth}
      style={style}
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityLabel ? "image" : undefined}
    />
  );
};
