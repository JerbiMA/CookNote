import { useAuthStore } from '../src/store/useAuthStore';

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState({
      accounts: {},
      currentUserId: null,
      status: 'idle',
      error: null,
    });
    useAuthStore.persist.clearStorage();
  });

  it('stores a salted password hash and starts a session after registration', async () => {
    const result = await useAuthStore.getState().register({
      name: 'Alex',
      email: '  ALEX@example.com ',
      password: 'un-mot-de-passe',
    });
    const state = useAuthStore.getState();
    const account = Object.values(state.accounts)[0];

    expect(result).toEqual({ ok: true });
    expect(account).toBeDefined();
    expect(account?.email).toBe('alex@example.com');
    expect(account?.passwordHash).toMatch(/^600000:[0-9a-f]{32}:[0-9a-f]{64}$/);
    expect(account?.passwordHash).not.toContain('un-mot-de-passe');
    expect(state.currentUserId).toBe(account?.id);
  });

  it('rejects an email address that already belongs to an account', async () => {
    await useAuthStore.getState().register({
      name: 'Alex',
      email: 'alex@example.com',
      password: 'un-mot-de-passe',
    });

    const result = await useAuthStore.getState().register({
      name: 'Alex 2',
      email: 'ALEX@example.com',
      password: 'un-autre-mot-de-passe',
    });

    expect(result).toEqual({
      ok: false,
      message: 'Cette adresse e-mail est déjà utilisée.',
    });
    expect(Object.keys(useAuthStore.getState().accounts)).toHaveLength(1);
  });

  it('uses a generic error for a wrong password and accepts the correct one', async () => {
    await useAuthStore.getState().register({
      name: 'Alex',
      email: 'alex@example.com',
      password: 'un-mot-de-passe',
    });
    useAuthStore.getState().signOut();

    const wrongPassword = await useAuthStore
      .getState()
      .login('alex@example.com', 'mauvais-mot-de-passe');
    expect(wrongPassword).toEqual({ ok: false, message: 'Identifiants incorrects.' });

    const correctPassword = await useAuthStore
      .getState()
      .login('alex@example.com', 'un-mot-de-passe');
    expect(correctPassword).toEqual({ ok: true });
    expect(useAuthStore.getState().currentUserId).not.toBeNull();
  });
});
