import { COIN_IDS, COINS } from '../data/coins';
import type { CoinId, CoinPrice, PriceResponse } from '../types';

const API_BASE_URL = 'https://api.coingecko.com/api/v3/simple/price';
const REQUEST_TIMEOUT_MS = 15000;

function parsePrices(value: unknown): PriceResponse {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('El servicio devolvió un formato inesperado.');
  }

  const parsed: PriceResponse = {};
  for (const coin of COINS) {
    if (!(coin.id in value)) continue;

    const entry: unknown = Reflect.get(value, coin.id);
    if (
      typeof entry !== 'object' ||
      entry === null ||
      !('usd' in entry) ||
      typeof entry.usd !== 'number' ||
      !Number.isFinite(entry.usd) ||
      entry.usd < 0
    ) {
      throw new Error(`El servicio devolvió un precio inválido para ${coin.name}.`);
    }

    parsed[coin.id] = { usd: entry.usd };
  }

  return parsed;
}

async function requestPrices(ids: readonly CoinId[]): Promise<PriceResponse> {
  const query = new URLSearchParams({
    ids: ids.join(','),
    vs_currencies: 'usd',
  });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}?${query.toString()}`, {
      signal: controller.signal,
    });

    if (!response.ok) {
      if (response.status === 429) {
        throw new Error(
          'El servicio recibió demasiadas consultas. Esperá un momento y volvé a intentar.',
        );
      }
      throw new Error(`El servicio no pudo responder (HTTP ${response.status}).`);
    }

    const data: unknown = await response.json();
    return parsePrices(data);
  } finally {
    clearTimeout(timeout);
  }
}

export function fetchPrices(): Promise<PriceResponse> {
  return requestPrices(COIN_IDS);
}

export async function fetchCoinPrice(id: CoinId): Promise<CoinPrice> {
  const prices = await requestPrices([id]);
  const price = prices[id];
  if (!price) {
    throw new Error('El servicio no informó el precio solicitado.');
  }
  return price;
}
