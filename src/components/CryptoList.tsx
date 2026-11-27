import type { CoinId, PricedCoin } from '../types';
import { CryptoCard } from './CryptoCard';

interface CryptoListProps {
  coins: PricedCoin[];
  totalAvailable: number;
  favoriteIds: CoinId[];
  onToggleFavorite: (id: CoinId) => void;
}

export function CryptoList({
  coins,
  totalAvailable,
  favoriteIds,
  onToggleFavorite,
}: CryptoListProps) {
  if (coins.length === 0) return null;

  return (
    <section className="results" aria-labelledby="resultados-titulo">
      <div className="results-heading">
        <h3 id="resultados-titulo">Resultados de la consulta</h3>
        <p>
          {coins.length} visibles · {totalAvailable} disponibles · {favoriteIds.length}{' '}
          {favoriteIds.length === 1 ? 'favorito' : 'favoritos'}
        </p>
      </div>
      <div className="cards">
        {coins.map((coin) => (
          <CryptoCard
            key={coin.id}
            coin={coin}
            favorite={favoriteIds.includes(coin.id)}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    </section>
  );
}
