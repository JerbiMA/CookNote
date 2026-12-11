import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { JournalStackParamList } from '@/navigation/types';
import { JournalEntryDetailScreen, JournalEntryFormScreen, JournalListScreen, JournalScannerScreen } from '@/screens/JournalScreens';

const Stack = createNativeStackNavigator<JournalStackParamList>();

export function JournalNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="JournalList" component={JournalListScreen} options={{ title: 'Carnet de cuisine' }} />
      <Stack.Screen name="JournalEntryForm" component={JournalEntryFormScreen} options={{ title: 'Nouveau plat' }} />
      <Stack.Screen name="JournalScanner" component={JournalScannerScreen} options={{ title: 'Scanner un QR code', presentation: 'modal' }} />
      <Stack.Screen name="JournalEntryDetail" component={JournalEntryDetailScreen} options={{ title: 'Souvenir culinaire' }} />
    </Stack.Navigator>
  );
}
