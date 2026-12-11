import { selectAverageRating, useJournalStore } from '@/store/useJournalStore';

describe('journal store', () => {
  beforeEach(() => {
    useJournalStore.setState({ entriesByUser: {} });
  });

  it('keeps entries separate by user and derives the average rating', () => {
    const firstId = useJournalStore.getState().add('user-a', {
      recipeId: 'r-001',
      recipeTitle: 'Pates',
      photoUri: null,
      date: '2026-12-11T12:00:00.000Z',
      rating: 5,
      comment: 'Bon',
    });
    useJournalStore.getState().add('user-a', {
      recipeId: 'r-002',
      recipeTitle: 'Soupe',
      photoUri: null,
      date: '2026-12-11T12:00:00.000Z',
      rating: 3,
      comment: '',
    });

    const state = useJournalStore.getState();
    expect(state.entriesByUser['user-a']).toHaveLength(2);
    expect(state.entriesByUser['user-b']).toBeUndefined();
    expect(state.entriesByUser['user-a']?.some((entry) => entry.id === firstId)).toBe(true);
    expect(selectAverageRating(state, 'user-a')).toBe(4);
    expect(selectAverageRating(state, 'user-b')).toBe(0);
  });

  it('removes only the requested journal entry', () => {
    const id = useJournalStore.getState().add('user-a', {
      recipeId: 'r-001',
      recipeTitle: 'Pates',
      photoUri: null,
      date: '2026-12-11T12:00:00.000Z',
      rating: 4,
      comment: '',
    });

    useJournalStore.getState().remove('user-a', id);

    expect(useJournalStore.getState().entriesByUser['user-a']).toEqual([]);
  });
});
