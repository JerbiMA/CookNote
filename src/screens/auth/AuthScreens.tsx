import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { TextInputProps } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/useAuthStore';
import type { AuthStackParamList } from '@/navigation/types';
import {
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
} from '@/utils/validators';

type LoginProps = NativeStackScreenProps<AuthStackParamList, 'Login'>;
type RegisterProps = NativeStackScreenProps<AuthStackParamList, 'Register'>;

type AuthFieldProps = Pick<
  TextInputProps,
  | 'value'
  | 'onChangeText'
  | 'secureTextEntry'
  | 'keyboardType'
  | 'autoCapitalize'
  | 'autoComplete'
  | 'textContentType'
> & {
  label: string;
  error?: string;
};

function AuthField({ label, error, ...inputProps }: AuthFieldProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        {...inputProps}
        style={[
          styles.input,
          { backgroundColor: colors.surface, borderColor: error ? colors.danger : colors.border, color: colors.text },
        ]}
        placeholderTextColor={colors.muted}
        autoCorrect={false}
      />
      {error ? <Text style={[styles.fieldError, { color: colors.danger }]}>{error}</Text> : null}
    </View>
  );
}

function AuthButton({
  title,
  onPress,
  disabled,
}: {
  title: string;
  onPress: () => void;
  disabled: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.primaryButton,
        { backgroundColor: colors.primary },
        disabled ? styles.buttonDisabled : undefined,
        pressed && !disabled ? styles.buttonPressed : undefined,
      ]}>
      {disabled ? (
        <ActivityIndicator color="#ffffff" />
      ) : (
        <Text style={styles.primaryButtonText}>{title}</Text>
      )}
    </Pressable>
  );
}

export function LoginScreen({ navigation }: LoginProps) {
  const { colors } = useTheme();
  const login = useAuthStore((state) => state.login);
  const status = useAuthStore((state) => state.status);
  const error = useAuthStore((state) => state.error);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);

  const submit = async () => {
    await login(email, password);
  };

  return (
    <AuthLayout>
      <Text style={[styles.eyebrow, { color: colors.primary }]}>VOTRE CARNET DE CUISINE</Text>
      <Text style={[styles.title, { color: colors.text }]}>Bienvenue sur CookNote</Text>
      <Text style={[styles.subtitle, { color: colors.muted }]}>
        Retrouvez vos recettes et vos idées de repas.
      </Text>
      <View style={styles.form}>
        <AuthField
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
        />
        <AuthField
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!passwordVisible}
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => setPasswordVisible((visible) => !visible)}
          style={styles.visibilityButton}>
          <Text style={[styles.linkText, { color: colors.primary }]}>
            {passwordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          </Text>
        </Pressable>
        {error ? <Text style={[styles.formError, { color: colors.danger }]}>{error}</Text> : null}
        <AuthButton
          title="Se connecter"
          onPress={submit}
          disabled={status === 'loading'}
        />
      </View>
      <Pressable onPress={() => navigation.navigate('Register')}>
        <Text style={[styles.footerText, { color: colors.muted }]}>
          Pas encore de compte ? <Text style={[styles.linkText, { color: colors.primary }]}>Créer un compte</Text>
        </Text>
      </Pressable>
    </AuthLayout>
  );
}

type RegisterErrors = Partial<
  Record<'name' | 'email' | 'password' | 'confirmation', string>
>;

export function RegisterScreen({ navigation }: RegisterProps) {
  const { colors } = useTheme();
  const register = useAuthStore((state) => state.register);
  const status = useAuthStore((state) => state.status);
  const storeError = useAuthStore((state) => state.error);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});

  const submit = async () => {
    const nextErrors: RegisterErrors = {};
    if (name.trim().length === 0) {
      nextErrors.name = 'Saisissez votre nom.';
    }
    const emailError = validateEmail(email);
    if (emailError !== null) {
      nextErrors.email = emailError;
    }
    const passwordError = validatePassword(password);
    if (passwordError !== null) {
      nextErrors.password = passwordError;
    }
    const confirmationError = validatePasswordConfirmation(password, confirmation);
    if (confirmationError !== null) {
      nextErrors.confirmation = confirmationError;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const result = await register({ name, email, password });
    if (!result.ok && result.message === 'Cette adresse e-mail est déjà utilisée.') {
      setErrors({ email: result.message });
    }
  };

  return (
    <AuthLayout>
      <Text style={[styles.eyebrow, { color: colors.primary }]}>COMMENCEZ VOTRE CARNET</Text>
      <Text style={[styles.title, { color: colors.text }]}>Créer un compte</Text>
      <Text style={[styles.subtitle, { color: colors.muted }]}>Vos données restent sur cet appareil.</Text>
      <View style={styles.form}>
        <AuthField
          label="Nom"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          error={errors.name}
        />
        <AuthField
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          error={errors.email}
        />
        <View>
          <AuthField
            label="Mot de passe (8 caractères minimum)"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!passwordVisible}
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
            error={errors.password}
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => setPasswordVisible((visible) => !visible)}
            style={styles.visibilityButton}>
            <Text style={[styles.linkText, { color: colors.primary }]}>
              {passwordVisible ? 'Masquer les mots de passe' : 'Afficher les mots de passe'}
            </Text>
          </Pressable>
        </View>
        <AuthField
          label="Confirmer le mot de passe"
          value={confirmation}
          onChangeText={setConfirmation}
          secureTextEntry={!passwordVisible}
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          error={errors.confirmation}
        />
        {storeError && !errors.email ? (
          <Text style={[styles.formError, { color: colors.danger }]}>{storeError}</Text>
        ) : null}
        <AuthButton
          title="Créer mon compte"
          onPress={submit}
          disabled={status === 'loading'}
        />
      </View>
      <Pressable onPress={() => navigation.navigate('Login')}>
        <Text style={[styles.footerText, { color: colors.muted }]}>
          Vous avez déjà un compte ? <Text style={[styles.linkText, { color: colors.primary }]}>Se connecter</Text>
        </Text>
      </Pressable>
    </AuthLayout>
  );
}

function AuthLayout({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.keyboardArea}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled">
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fffaf1' },
  keyboardArea: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  card: {
    backgroundColor: '#ffffff',
    borderColor: '#ece8dc',
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
  },
  eyebrow: {
    color: '#6c815e',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  title: { color: '#263526', fontSize: 27, fontWeight: '700' },
  subtitle: { color: '#667264', fontSize: 15, lineHeight: 22, marginTop: 8 },
  form: { gap: 14, marginTop: 24 },
  field: { gap: 6 },
  label: { color: '#344234', fontSize: 14, fontWeight: '600' },
  input: {
    backgroundColor: '#fbfaf6',
    borderColor: '#dfe4d8',
    borderRadius: 12,
    borderWidth: 1,
    color: '#263526',
    fontSize: 16,
    minHeight: 50,
    paddingHorizontal: 14,
  },
  inputError: { borderColor: '#b84f3c' },
  fieldError: { color: '#a63b2d', fontSize: 12 },
  formError: { color: '#a63b2d', fontSize: 14 },
  visibilityButton: { alignSelf: 'flex-end', paddingVertical: 4 },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#55764c',
    borderRadius: 14,
    justifyContent: 'center',
    minHeight: 52,
    marginTop: 4,
  },
  primaryButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
  buttonDisabled: { opacity: 0.68 },
  buttonPressed: { opacity: 0.86 },
  footerText: { color: '#586456', fontSize: 14, marginTop: 20, textAlign: 'center' },
  linkText: { color: '#42653a', fontWeight: '700' },
});
