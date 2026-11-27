import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { isCoinId } from '../data/coins';
import type { CoinId } from '../types';

interface FavoritesState {
  favoriteIds: CoinId[];
  toggleFavorite: (id: CoinId) => void;
}

function sanitizeFavoriteIds(value: unknown): CoinId[] {
  if (!Array.isArray(value)) return [];
  const validIds = value.filter((id): id is CoinId => typeof id === 'string' && isCoinId(id));
  return [...new Set(validIds)];
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      favoriteIds: [],
      toggleFavorite: (id) => {
        set((state) => ({
          favoriteIds: state.favoriteIds.includes(id)
            ? state.favoriteIds.filter((favoriteId) => favoriteId !== id)
            : [...state.favoriteIds, id],
        }));
      },
    }),
    {
      name: 'pulso-abierto-favoritos',
      partialize: (state) => ({ favoriteIds: state.favoriteIds }),
      merge: (persistedState, currentState) => {
        const storedIds =
          typeof persistedState === 'object' && persistedState !== null && 'favoriteIds' in persistedState
            ? sanitizeFavoriteIds(Reflect.get(persistedState, 'favoriteIds'))
            : currentState.favoriteIds;

        return { ...currentState, favoriteIds: storedIds };
      },
    },
  ),
);
