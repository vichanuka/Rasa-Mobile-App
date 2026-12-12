import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

/**
 * Every route in the app and the params it receives.
 * `undefined` = the screen takes no params.
 */

// Auth flow (shown when logged out)
export type AuthStackParamList = {
  // After registering, Login can pre-fill the new username.
  Login: { prefillUsername?: string } | undefined;
  Register: undefined;
};

// Home tab: list → details. Details gets only the meal id, never the whole object.
export type HomeStackParamList = {
  /** `category`: the selected category (set by the row or "See all"). */
  HomeList: { category?: string } | undefined;
  Details: { mealId: string };
  /** "See all" categories; `selected` is highlighted. */
  Categories: { selected?: string } | undefined;
  /** Recipe search by name. */
  Search: undefined;
};

// Favourites tab: saved list → the same Details screen (back returns to Favourites).
export type FavouritesStackParamList = {
  FavouritesList: undefined;
  Details: { mealId: string };
};

// Surprise tab: random recipe → the same Details screen.
export type SurpriseStackParamList = {
  SurpriseHome: undefined;
  Details: { mealId: string };
};

// Bottom tabs (shown when logged in)
export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParamList>;
  SurpriseTab: NavigatorScreenParams<SurpriseStackParamList>;
  ProfileTab: undefined;
};

// Root: switches between the two flows
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
  /**
   * Step-by-step cooking (full screen, above the tabs so it works from both
   * the Home and the Favourites Details screen). Gets only the meal id.
   */
  CookingMode: { mealId: string };
};

/* ---------- Screen prop helpers (use these in screen components) ---------- */

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<AuthStackParamList, T>,
    RootStackScreenProps<keyof RootStackParamList>
  >;

export type MainTabScreenProps<T extends keyof MainTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<MainTabParamList, T>,
    RootStackScreenProps<keyof RootStackParamList>
  >;

export type HomeStackScreenProps<T extends keyof HomeStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<HomeStackParamList, T>,
    MainTabScreenProps<keyof MainTabParamList>
  >;

export type FavouritesStackScreenProps<
  T extends keyof FavouritesStackParamList,
> = CompositeScreenProps<
  NativeStackScreenProps<FavouritesStackParamList, T>,
  MainTabScreenProps<keyof MainTabParamList>
>;

export type SurpriseStackScreenProps<T extends keyof SurpriseStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<SurpriseStackParamList, T>,
    MainTabScreenProps<keyof MainTabParamList>
  >;

/** Details lives in the Home, Favourites and Surprise stacks. */
export type DetailsScreenProps =
  | HomeStackScreenProps<'Details'>
  | FavouritesStackScreenProps<'Details'>
  | SurpriseStackScreenProps<'Details'>;

// Gives `useNavigation()` the app's route types without passing generics each time.
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
