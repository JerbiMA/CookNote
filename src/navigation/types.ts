export type RootStackParamList = {
  Auth: undefined;
  App: undefined;
  Profile: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type AppTabsParamList = {
  Discover: NavigatorScreenParams<DiscoverStackParamList>;
  MyRecipes: undefined;
  Shopping: undefined;
  Journal: undefined;
};

export type JournalStackParamList = {
  JournalList: undefined;
  JournalEntryForm: { recipeId?: string } | undefined;
  JournalScanner: undefined;
  JournalEntryDetail: { entryId: string };
};

export type DiscoverStackParamList = {
  DiscoverHome: undefined;
  RecipeDetail: { recipeId: string };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
import type { NavigatorScreenParams } from '@react-navigation/native';

