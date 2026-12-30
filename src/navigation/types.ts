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
  MyRecipes: NavigatorScreenParams<MyRecipesStackParamList>;
  Shopping: undefined;
  Journal: undefined;
};

export type MyRecipesStackParamList = {
  MyRecipesList: undefined;
  MyRecipeForm: { recipeId?: string } | undefined;
  MyRecipeDetail: { recipeId: string };
};

export type JournalStackParamList = {
  JournalList: undefined;
  JournalEntryForm: { recipeId?: string } | undefined;
  JournalScanner: undefined;
  JournalEntryDetail: { entryId: string };
};

export type DiscoverStackParamList = {
  DiscoverHome: undefined;
  CategoryRecipes: { category: Category };
  RecipeDetail: { recipeId: string };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
import type { NavigatorScreenParams } from '@react-navigation/native';
import type { Category } from '@/types/recipe';

