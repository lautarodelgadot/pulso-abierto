import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCoinPrice } from '../services/coinGecko';
import { useFavoritesStore } from '../stores/favoritesStore';
import { CoinDetailPage } from './CoinDetailPage';

vi.mock('../services/coinGecko', () => ({
  fetchPrices: vi.fn(),
  fetchCoinPrice: vi.fn(),
}));

const mockFetchCoinPrice = vi.mocked(fetchCoinPrice);

describe('CoinDetailPage', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    localStorage.clear();
    useFavoritesStore.setState({ favoriteIds: [] });
    mockFetchCoinPrice.mockReset();
    mockFetchCoinPrice.mockResolvedValue({ usd: 65000 });
  });

  it('representa y actualiza el mismo favorito global desde el detalle', async () => {
    const user = userEvent.setup();
    useFavoritesStore.setState({ favoriteIds: ['bitcoin'] });
    render(
      <MemoryRouter initialEntries={['/criptomonedas/bitcoin']}>
        <Routes>
          <Route path="/criptomonedas/:id" element={<CoinDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole('button', { name: /quitar bitcoin como favorito/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /quitar bitcoin como favorito/i }));
    expect(
      screen.getByRole('button', { name: /marcar bitcoin como favorito/i }),
    ).toBeInTheDocument();
    expect(useFavoritesStore.getState().favoriteIds).toEqual([]);
  });
});
