import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { OperationStatus } from '../components/OperationStatus';
import { getCoinMetadata, isCoinId } from '../data/coins';
import { fetchCoinPrice } from '../services/coinGecko';
import { useFavoritesStore } from '../stores/favoritesStore';
import type { OperationState } from '../types';
import { describeFetchError } from '../utils/errors';
import { formatDateTime, formatUsd } from '../utils/format';

export function CoinDetailPage() {
  const { id } = useParams();
  const coinId = isCoinId(id) ? id : undefined;
  const coin = coinId ? getCoinMetadata(coinId) : undefined;
  const [operation, setOperation] = useState<OperationState>('loading');
  const [price, setPrice] = useState<number | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [attempt, setAttempt] = useState(0);
  const favorite = useFavoritesStore(
    (state) => coinId !== undefined && state.favoriteIds.includes(coinId),
  );
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);

  useEffect(() => {
    if (!coinId) return;

    let active = true;
    setOperation('loading');
    setErrorMessage('');

    void fetchCoinPrice(coinId)
      .then((coinPrice) => {
        if (!active) return;
        setPrice(coinPrice.usd);
        setUpdatedAt(new Date());
        setOperation('result');
      })
      .catch((error: unknown) => {
        if (!active) return;
        setPrice(null);
        setUpdatedAt(null);
        setErrorMessage(`No se pudo obtener el detalle. ${describeFetchError(error)}`);
        setOperation('error');
      });

    return () => {
      active = false;
    };
  }, [coinId, attempt]);

  if (!coin) {
    return (
      <section className="dashboard not-found-detail" aria-labelledby="detalle-inexistente">
        <p className="eyebrow">DETALLE NO DISPONIBLE</p>
        <h1 id="detalle-inexistente">La criptomoneda solicitada no existe.</h1>
        <p>
          La aplicación sólo admite Bitcoin, Ethereum y Solana. Revisá la dirección o volvé a la
          consulta principal.
        </p>
        <Link className="primary-link" to="/">
          Volver a la consulta
        </Link>
      </section>
    );
  }

  return (
    <>
      <section className="intro detail-intro" aria-labelledby="detalle-titulo">
        <p className="eyebrow">DETALLE DE CRIPTOMONEDA</p>
        <h1 id="detalle-titulo">{coin.name}</h1>
        <p className="lead">{coin.summary}</p>
      </section>

      <section className="dashboard detail-dashboard" aria-labelledby="detalle-precio-titulo">
        <Link className="back-link" to="/">
          ← Volver a resultados
        </Link>
        <article className="detail-card">
          <div className="coin-heading">
            <span className={`coin-icon ${coin.id}`} aria-hidden="true">
              {coin.icon}
            </span>
            <div>
              <h2 id="detalle-precio-titulo">Precio actual de {coin.name}</h2>
              <p className="symbol">{coin.symbol}</p>
            </div>
          </div>

          <div className="detail-actions">
            <button
              className="favorite-button"
              type="button"
              aria-pressed={favorite}
              aria-label={`${favorite ? 'Quitar' : 'Marcar'} ${coin.name} como favorito`}
              onClick={() => toggleFavorite(coin.id)}
            >
              {favorite ? 'Quitar favorito' : 'Marcar favorito'}
            </button>
            {favorite ? <span className="favorite-label">Favorito guardado</span> : null}
          </div>

          {operation === 'result' && price !== null ? (
            <p className="detail-price">{formatUsd(price)}</p>
          ) : null}

          {operation !== 'result' ? (
            <OperationStatus
              state={operation}
              message={
                operation === 'loading'
                  ? 'Consultando · Estamos obteniendo el precio actualizado.'
                  : errorMessage
              }
              onRetry={() => setAttempt((current) => current + 1)}
            />
          ) : null}

          <dl className="detail-data">
            <div>
              <dt>Identificador</dt>
              <dd>{coin.id}</dd>
            </div>
            <div>
              <dt>Símbolo</dt>
              <dd>{coin.symbol}</dd>
            </div>
            <div>
              <dt>Moneda de referencia</dt>
              <dd>Dólares estadounidenses (USD)</dd>
            </div>
            <div>
              <dt>Fuente</dt>
              <dd>CoinGecko API</dd>
            </div>
          </dl>

          <p className="timestamp">
            {updatedAt
              ? `Consulta realizada: ${formatDateTime(updatedAt)} · Fuente: CoinGecko`
              : 'La información se reconstruye al acceder directamente a esta URL.'}
          </p>
        </article>
      </section>
    </>
  );
}
