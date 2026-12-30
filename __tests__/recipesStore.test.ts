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
      dailyStatus: 'idle',
      dailyError: null,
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

  it('keeps catalog, search results, and the daily recipe when requests overlap', async () => {
    const loadCatalog = useRecipesStore.getState().loadAll();
    const search = useRecipesStore.getState().search('Pâtes au thon et citron');
    const loadDaily = useRecipesStore.getState().loadRandom();
    const allRequests = Promise.all([loadCatalog, search, loadDaily]);

    await jest.advanceTimersByTimeAsync(800);
    await allRequests;

    const state = useRecipesStore.getState();
    expect(state.catalog).toHaveLength(40);
    expect(state.recipes.map((recipe) => recipe.id)).toEqual(['r-005']);
    expect(state.dailyRecipe).not.toBeNull();
    expect(state.status).toBe('success');
    expect(state.dailyStatus).toBe('success');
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
