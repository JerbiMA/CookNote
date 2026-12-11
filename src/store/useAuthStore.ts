import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { StoredAccount, User } from '@/types/user';
import { mmkvStorage } from '@/store/storage';
import { createPasswordHash, verifyPasswordHash } from '@/utils/passwordHash';
import { validateEmail, validatePassword } from '@/utils/validators';
import { randomBytes } from 'react-native-quick-crypto';

export type RequestStatus = 'idle' | 'loading' | 'success' | 'error';
export type AuthResult = { ok: true } | { ok: false; message: string };

type RegistrationInput = {
  name: string;
  email: string;
  password: string;
};

type AuthState = {
  accounts: Record<string, StoredAccount>;
  currentUserId: string | null;
  status: RequestStatus;
  error: string | null;
  hasHydrated: boolean;
  setHasHydrated: (hasHydrated: boolean) => void;
  register: (input: RegistrationInput) => Promise<AuthResult>;
  login: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accounts: {},
      currentUserId: null,
      status: 'idle',
      error: null,
      hasHydrated: false,
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      register: async ({ name, email, password }) => {
        set({ status: 'loading', error: null });

        const normalizedEmail = email.trim().toLowerCase();
        const emailError = validateEmail(normalizedEmail);
        const passwordError = validatePassword(password);
        if (name.trim().length === 0 || emailError !== null || passwordError !== null) {
          const message =
            name.trim().length === 0
              ? 'Saisissez votre nom.'
              : (emailError ?? passwordError ?? 'Vérifiez les champs saisis.');
          set({ status: 'error', error: message });
          return { ok: false, message };
        }

        const emailAlreadyUsed = Object.values(get().accounts).some(
          (account) => account.email === normalizedEmail,
        );
        if (emailAlreadyUsed) {
          const message = 'Cette adresse e-mail est déjà utilisée.';
          set({ status: 'error', error: message });
          return { ok: false, message };
        }

        try {
          const id = `u-${randomBytes(16).toString('hex')}`;
          const passwordHash = await createPasswordHash(password);
          const account: StoredAccount = {
            id,
            name: name.trim(),
            email: normalizedEmail,
            passwordHash,
          };

          set((state) => ({
            accounts: { ...state.accounts, [id]: account },
            currentUserId: id,
            status: 'success',
            error: null,
          }));
          return { ok: true };
        } catch {
          const message = 'Impossible de créer le compte. Réessayez.';
          set({ status: 'error', error: message });
          return { ok: false, message };
        }
      },
      login: async (email, password) => {
        set({ status: 'loading', error: null });

        try {
          const normalizedEmail = email.trim().toLowerCase();
          const account = Object.values(get().accounts).find(
            (candidate) => candidate.email === normalizedEmail,
          );
          const passwordMatches =
            account !== undefined &&
            (await verifyPasswordHash(password, account.passwordHash));

          if (account === undefined || !passwordMatches) {
            const message = 'Identifiants incorrects.';
            set({ status: 'error', error: message });
            return { ok: false, message };
          }

          set({ currentUserId: account.id, status: 'success', error: null });
          return { ok: true };
        } catch {
          const message = 'Identifiants incorrects.';
          set({ status: 'error', error: message });
          return { ok: false, message };
        }
      },
      signOut: () => set({ currentUserId: null, status: 'idle', error: null }),
    }),
    {
      name: 'cooknote-auth-v1',
      storage: createJSONStorage(() => mmkvStorage),
      partialize: (state) => ({
        accounts: state.accounts,
        currentUserId: state.currentUserId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

export function selectCurrentUser(
  state: AuthState,
): User | null {
  if (state.currentUserId === null) {
    return null;
  }

  const account = state.accounts[state.currentUserId];
  if (account === undefined) {
    return null;
  }

  const { id, name, email } = account;
  return { id, name, email };
}
