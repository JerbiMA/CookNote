import { Pressable, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp, ParamListBase } from '@react-navigation/native';
import type { RootStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme/ThemeProvider';

export function ProfileHeaderButton() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const rootNavigation = navigation.getParent<NavigationProp<RootStackParamList>>('RootStack');
  const { colors } = useTheme();
  return (
    <Pressable accessibilityLabel="Ouvrir le profil" accessibilityRole="button" onPress={() => rootNavigation?.navigate('Profile')} style={styles.button}>
      <Text style={[styles.icon, { color: colors.primary }]}>◉</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { paddingHorizontal: 12, paddingVertical: 8 },
  icon: { color: '#55764c', fontSize: 22 },
});
