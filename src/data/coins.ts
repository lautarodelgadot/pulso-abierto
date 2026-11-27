import type { CoinId, CoinMetadata } from '../types';

export const COINS: readonly CoinMetadata[] = [
  {
    id: 'bitcoin',
    name: 'Bitcoin',
    symbol: 'BTC',
    icon: '₿',
    summary:
      'La primera criptomoneda ampliamente adoptada. Suele utilizarse como referencia general del mercado.',
  },
  {
    id: 'ethereum',
    name: 'Ethereum',
    symbol: 'ETH',
    icon: 'Ξ',
    summary:
      'Plataforma descentralizada que permite ejecutar contratos inteligentes y aplicaciones distribuidas.',
  },
  {
    id: 'solana',
    name: 'Solana',
    symbol: 'SOL',
    icon: '◎',
    summary:
      'Red orientada a operaciones rápidas y de bajo costo, utilizada por aplicaciones descentralizadas.',
  },
] as const;

export const COIN_IDS = COINS.map((coin) => coin.id) as CoinId[];

export function isCoinId(value: string | undefined): value is CoinId {
  return COINS.some((coin) => coin.id === value);
}

export function getCoinMetadata(id: CoinId): CoinMetadata {
  const coin = COINS.find((item) => item.id === id);
  if (!coin) throw new Error(`No existe metadata para ${id}`);
  return coin;
}
