import { Link } from 'react-router-dom';
import type { PricedCoin } from '../types';
import { formatUsd } from '../utils/format';

interface CryptoCardProps {
  coin: PricedCoin;
  favorite: boolean;
  onToggleFavorite: (id: PricedCoin['id']) => void;
}

export function CryptoCard({ coin, favorite, onToggleFavorite }: CryptoCardProps) {
  return (
    <article className="card" data-favorite={favorite || undefined}>
      <div className="coin-heading">
        <span className={`coin-icon ${coin.id}`} aria-hidden="true">
          {coin.icon}
        </span>
        <div>
          <h4>{coin.name}</h4>
          <p className="symbol">{coin.symbol}</p>
        </div>
      </div>
      <p className="price">{formatUsd(coin.price)}</p>
      <p className="price-label">Dólares estadounidenses · USD</p>
      {favorite ? <p className="favorite-label">Favorito</p> : null}
      <div className="card-actions">
        <Link className="detail-link" to={`/criptomonedas/${coin.id}`}>
          Ver detalle
        </Link>
        <button
          className="favorite-button"
          type="button"
          aria-pressed={favorite}
          aria-label={`${favorite ? 'Quitar' : 'Marcar'} ${coin.name} como favorito`}
          onClick={() => onToggleFavorite(coin.id)}
        >
          {favorite ? 'Quitar favorito' : 'Marcar favorito'}
        </button>
      </div>
    </article>
  );
}
