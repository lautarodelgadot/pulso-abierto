import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPrices } from '../services/coinGecko';
import { useFavoritesStore } from '../stores/favoritesStore';
import type { PriceResponse } from '../types';
import { HomePage } from './HomePage';

vi.mock('../services/coinGecko', () => ({
  fetchPrices: vi.fn(),
  fetchCoinPrice: vi.fn(),
}));

const mockFetchPrices = vi.mocked(fetchPrices);
const prices: PriceResponse = {
  bitcoin: { usd: 65000 },
  ethereum: { usd: 3200 },
  solana: { usd: 145 },
};

function renderHomePage() {
  return render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );
}

describe('HomePage', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    localStorage.clear();
    useFavoritesStore.setState({ favoriteIds: [] });
    mockFetchPrices.mockReset();
  });

  it('permite marcar y desmarcar una criptomoneda como favorita', async () => {
    const user = userEvent.setup();
    mockFetchPrices.mockResolvedValue(prices);
    renderHomePage();

    await user.click(screen.getByRole('button', { name: /consultar precios/i }));
    expect(await screen.findByText('Bitcoin')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /marcar bitcoin como favorito/i }));
    expect(
      screen.getByRole('button', { name: /quitar bitcoin como favorito/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/1 favorito/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /quitar bitcoin como favorito/i }));
    expect(
      screen.getByRole('button', { name: /marcar bitcoin como favorito/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/0 favoritos/)).toBeInTheDocument();
  });

  it('muestra la carga seguida de un resultado exitoso', async () => {
    const user = userEvent.setup();
    let resolvePrices: (value: PriceResponse) => void = () => undefined;
    mockFetchPrices.mockImplementation(
      () =>
        new Promise<PriceResponse>((resolve) => {
          resolvePrices = resolve;
        }),
    );
    renderHomePage();

    await user.click(screen.getByRole('button', { name: /consultar precios/i }));
    expect(screen.getByText(/Consultando · Estamos obteniendo los precios/)).toBeInTheDocument();

    resolvePrices(prices);
    expect(await screen.findByText(/3 de 3 resultados visibles/)).toBeInTheDocument();
    expect(screen.getByText('Ethereum')).toBeInTheDocument();
  });

  it('muestra un error comprensible y permite recuperarse con reintento', async () => {
    const user = userEvent.setup();
    mockFetchPrices.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    mockFetchPrices.mockResolvedValueOnce(prices);
    renderHomePage();

    await user.click(screen.getByRole('button', { name: /consultar precios/i }));
    expect(await screen.findByText(/No se pudieron obtener los precios/)).toBeInTheDocument();
    expect(screen.getByText(/Revisá tu conexión a Internet/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /volver a intentar/i }));
    expect(await screen.findByText('Bitcoin')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /volver a intentar/i })).not.toBeInTheDocument();
  });
});
