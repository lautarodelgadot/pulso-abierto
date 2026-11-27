import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchPrices } from './coinGecko';

describe('coinGecko service', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('devuelve datos tipados con la forma utilizada por la aplicación', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          bitcoin: { usd: 65000 },
          ethereum: { usd: 3200 },
          solana: { usd: 145 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchPrices()).resolves.toEqual({
      bitcoin: { usd: 65000 },
      ethereum: { usd: 3200 },
      solana: { usd: 145 },
    });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('api.coingecko.com/api/v3/simple/price'),
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  it('rechaza una respuesta HTTP con ok: false', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('error', { status: 429 })));

    await expect(fetchPrices()).rejects.toThrow(/demasiadas consultas/i);
  });
});
