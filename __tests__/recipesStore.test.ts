import { useRecipesStore } from '../src/store/useRecipesStore';

async function finishRequest(request: Promise<void>): Promise<void> {
  await jest.advanceTimersByTimeAsync(800);
  await request;
}

describe('useRecipesStore', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    useRecipesStore.setState({
      catalog: [],
      recipes: [],
      dailyRecipe: null,
      status: 'idle',
      error: null,
      lastRequest: null,
    });
    useRecipesStore.getState().setSimulateErrors(false);
  });

  afterEach(() => {
    useRecipesStore.getState().setSimulateErrors(false);
    jest.useRealTimers();
  });

  it('exposes loading then success states when it loads the catalogue', async () => {
    const request = useRecipesStore.getState().loadAll();
    expect(useRecipesStore.getState().status).toBe('loading');

    await finishRequest(request);

    expect(useRecipesStore.getState().status).toBe('success');
    expect(useRecipesStore.getState().catalog).toHaveLength(40);
  });

  it('keeps the error state and retries the last request', async () => {
    const actions = useRecipesStore.getState();
    actions.setSimulateErrors(true);
    await finishRequest(actions.loadAll());
    await finishRequest(actions.loadAll());
    await finishRequest(actions.loadAll());

    expect(useRecipesStore.getState().status).toBe('error');
    expect(useRecipesStore.getState().error).toBe('Erreur simulée pendant le chargement des recettes.');

    await finishRequest(useRecipesStore.getState().retry());

    expect(useRecipesStore.getState().status).toBe('success');
    expect(useRecipesStore.getState().error).toBeNull();
  });
});
