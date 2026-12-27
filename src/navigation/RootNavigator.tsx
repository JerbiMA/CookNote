import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { LoginScreen, RegisterScreen } from '@/screens/auth/AuthScreens';
import { DiscoverNavigator } from '@/navigation/DiscoverNavigator';
import { JournalNavigator } from '@/navigation/JournalNavigator';
import { ShoppingScreen } from '@/screens/ShoppingScreen';
import { MyRecipesScreen } from '@/screens/MyRecipesScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { ProfileHeaderButton } from '@/components/ProfileHeaderButton';
import { useTheme } from '@/theme/ThemeProvider';
import { useAuthStore } from '@/store/useAuthStore';
import type {
  AppTabsParamList,
  AuthStackParamList,
  RootStackParamList,
} from '@/navigation/types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const Tabs = createBottomTabNavigator<AppTabsParamList>();

const tabIcons: Record<keyof AppTabsParamList, string> = {
  Discover: '\u{1F50E}',
  MyRecipes: '\u2661',
  Shopping: '\u{1F6D2}',
  Journal: '\u{1F4D3}',
};

function createTabIcon(name: keyof AppTabsParamList) {
  return function TabIcon({ color }: { color: string }) {
    return <Text style={[styles.tabIcon, { color }]}>{tabIcons[name]}</Text>;
  };
}

const tabIconRenderers = {
  Discover: createTabIcon('Discover'),
  MyRecipes: createTabIcon('MyRecipes'),
  Shopping: createTabIcon('Shopping'),
  Journal: createTabIcon('Journal'),
};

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
    <Tabs.Navigator screenOptions={({ route }) => ({
      tabBarIcon: tabIconRenderers[route.name],
      headerRight: ProfileHeaderButton,
    })}>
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
  const mode = useTheme().mode;

  if (!hasHydrated) {
    return <HydrationScreen />;
  }

  return (
      <NavigationContainer theme={mode === 'dark' ? DarkTheme : DefaultTheme}>
        <RootStack.Navigator id="RootStack" screenOptions={{ headerShown: false }}>
        {accountExists ? (
            <>
              <RootStack.Screen name="App" component={AppTabs} />
              <RootStack.Screen name="Profile" component={ProfileScreen} options={{ headerShown: true, title: 'Profil' }} />
            </>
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
  tabIcon: {
    fontSize: 20,
  },
});
