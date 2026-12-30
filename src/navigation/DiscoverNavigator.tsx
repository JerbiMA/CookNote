import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DiscoverScreen } from '@/screens/DiscoverScreen';
import { CategoryRecipesScreen } from '@/screens/CategoryRecipesScreen';
import { RecipeDetailScreen } from '@/screens/RecipeDetailScreen';
import type { DiscoverStackParamList } from '@/navigation/types';
import { ProfileHeaderButton } from '@/components/ProfileHeaderButton';

const Stack = createNativeStackNavigator<DiscoverStackParamList>();

export function DiscoverNavigator() {
  return <Stack.Navigator screenOptions={{ headerRight: ProfileHeaderButton }}>
    <Stack.Screen name="DiscoverHome" component={DiscoverScreen} options={{ title: 'Découvrir' }} />
    <Stack.Screen name="CategoryRecipes" component={CategoryRecipesScreen} options={{ title: 'Catégorie' }} />
    <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} options={{ title: 'Recette' }} />
  </Stack.Navigator>;
}
