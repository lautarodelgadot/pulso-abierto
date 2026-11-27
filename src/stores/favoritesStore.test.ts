import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useFavoritesStore } from './favoritesStore';

describe('favoritesStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useFavoritesStore.setState({ favoriteIds: [] });
  });

  it('agrega y quita favoritos de manera inmutable', () => {
    const initialIds = useFavoritesStore.getState().favoriteIds;

    useFavoritesStore.getState().toggleFavorite('bitcoin');
    expect(useFavoritesStore.getState().favoriteIds).toEqual(['bitcoin']);
    expect(initialIds).toEqual([]);

    useFavoritesStore.getState().toggleFavorite('ethereum');
    expect(useFavoritesStore.getState().favoriteIds).toEqual(['bitcoin', 'ethereum']);

    useFavoritesStore.getState().toggleFavorite('bitcoin');
    expect(useFavoritesStore.getState().favoriteIds).toEqual(['ethereum']);
  });

  it('persiste únicamente la colección de favoritos', () => {
    useFavoritesStore.getState().toggleFavorite('solana');

    const raw = localStorage.getItem('pulso-abierto-favoritos');
    expect(raw).toBeTruthy();
    expect(raw).toContain('favoriteIds');
    expect(raw).toContain('solana');
    expect(raw).not.toContain('operation');
    expect(raw).not.toContain('errorMessage');
  });

  it('ignora identificadores inválidos al recuperar la persistencia', async () => {
    localStorage.setItem(
      'pulso-abierto-favoritos',
      JSON.stringify({ state: { favoriteIds: ['doge', 'bitcoin', 'bitcoin'] }, version: 0 }),
    );
    vi.resetModules();

    const rehydratedModule = await import('./favoritesStore');
    expect(rehydratedModule.useFavoritesStore.getState().favoriteIds).toEqual(['bitcoin']);
  });
});
