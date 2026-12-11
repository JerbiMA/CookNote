import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { LoginScreen, RegisterScreen } from '@/screens/auth/AuthScreens';
import { DiscoverNavigator } from '@/navigation/DiscoverNavigator';
import { JournalNavigator } from '@/navigation/JournalNavigator';
import { ShoppingScreen } from '@/screens/ShoppingScreen';
import { MyRecipesScreen } from '@/screens/MyRecipesScreen';
import { useAuthStore } from '@/store/useAuthStore';
import type {
  AppTabsParamList,
  AuthStackParamList,
  RootStackParamList,
} from '@/navigation/types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const Tabs = createBottomTabNavigator<AppTabsParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator>
      <AuthStack.Screen
        name="Login"
        component={LoginScreen}
        options={{ title: 'Connexion' }}
      />
      <AuthStack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ title: 'Inscription' }}
      />
    </AuthStack.Navigator>
  );
}

function AppTabs() {
  return (
    <Tabs.Navigator>
      <Tabs.Screen name="Discover" component={DiscoverNavigator} options={{ title: 'Découvrir', headerShown: false }} />
      <Tabs.Screen name="MyRecipes" component={MyRecipesScreen} options={{ title: 'Mes recettes' }} />
      <Tabs.Screen name="Shopping" component={ShoppingScreen} options={{ title: 'Courses' }} />
      <Tabs.Screen name="Journal" component={JournalNavigator} options={{ title: 'Carnet', headerShown: false }} />
    </Tabs.Navigator>
  );
}

function HydrationScreen() {
  return (
    <View style={styles.loading}>
      <Text style={styles.brand}>CookNote</Text>
      <ActivityIndicator color="#55764c" />
    </View>
  );
}

export function RootNavigator() {
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const currentUserId = useAuthStore((state) => state.currentUserId);
  const accountExists = useAuthStore(
    (state) => currentUserId !== null && state.accounts[currentUserId] !== undefined,
  );

  if (!hasHydrated) {
    return <HydrationScreen />;
  }

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {accountExists ? (
          <RootStack.Screen name="App" component={AppTabs} />
        ) : (
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    backgroundColor: '#fffaf1',
  },
  brand: {
    color: '#263526',
    fontSize: 28,
    fontWeight: '700',
  },
});
