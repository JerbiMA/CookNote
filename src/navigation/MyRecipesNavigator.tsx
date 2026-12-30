import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProfileHeaderButton } from '@/components/ProfileHeaderButton';
import type { MyRecipesStackParamList } from '@/navigation/types';
import { MyRecipeDetailScreen } from '@/screens/MyRecipeDetailScreen';
import { MyRecipeFormScreen } from '@/screens/MyRecipeFormScreen';
import { MyRecipesScreen } from '@/screens/MyRecipesScreen';

const Stack = createNativeStackNavigator<MyRecipesStackParamList>();

export function MyRecipesNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerRight: ProfileHeaderButton }}>
      <Stack.Screen name="MyRecipesList" component={MyRecipesScreen} options={{ title: 'Mes recettes' }} />
      <Stack.Screen name="MyRecipeForm" component={MyRecipeFormScreen} options={{ title: 'Formulaire recette' }} />
      <Stack.Screen name="MyRecipeDetail" component={MyRecipeDetailScreen} options={{ title: 'Détail recette' }} />
    </Stack.Navigator>
  );
}
