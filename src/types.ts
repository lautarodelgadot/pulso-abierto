export type CoinId = 'bitcoin' | 'ethereum' | 'solana';

export interface CoinMetadata {
  id: CoinId;
  name: string;
  symbol: string;
  icon: string;
  summary: string;
}

export interface CoinPrice {
  usd: number;
}

export type PriceResponse = Partial<Record<CoinId, CoinPrice>>;

export type OperationState = 'initial' | 'loading' | 'result' | 'empty' | 'error';

export type SortOrder = 'name' | 'price-desc' | 'price-asc';

export interface QueryCriteria {
  search: string;
  sortOrder: SortOrder;
}

export interface PricedCoin extends CoinMetadata {
  price: number;
}
