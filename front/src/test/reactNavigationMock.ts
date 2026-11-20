/** Jest stub — @react-navigation/native ships ESM that node preset cannot load. */
/* eslint-disable @typescript-eslint/no-unused-vars */

export const useNavigation = (): { navigate: jest.Mock; goBack: jest.Mock } => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
});

export const useFocusEffect = jest.fn();

export const useRoute = (): { params: Record<string, unknown> } => ({
  params: {},
});

export const NavigationContainer = ({
  children,
}: {
  children?: unknown;
}): unknown => children;

export const createNavigationContainerRef = jest.fn();

export type CompositeNavigationProp<_T, _U> = Record<string, never>;
export type NativeStackNavigationProp<_T, _U = undefined> = Record<string, never>;
export type BottomTabNavigationProp<_T, _U = undefined> = Record<string, never>;
export type NavigatorScreenParams<_T> = _T;
export type RouteProp<_T, _U extends string> = { params: Record<string, unknown> };
export type NavigationProp<_T> = Record<string, never>;