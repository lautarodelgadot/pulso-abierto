import { useCallback, useMemo, useRef, useState } from 'react';
import { CryptoList } from '../components/CryptoList';
import { InterfaceStateTester, type DemoState } from '../components/InterfaceStateTester';
import { OperationStatus } from '../components/OperationStatus';
import { SearchControls } from '../components/SearchControls';
import { COINS } from '../data/coins';
import { fetchPrices } from '../services/coinGecko';
import { useFavoritesStore } from '../stores/favoritesStore';
import type { OperationState, PriceResponse, QueryCriteria } from '../types';
import { describeFetchError } from '../utils/errors';
import { formatDateTime } from '../utils/format';

const EMPTY_PRICES: PriceResponse = {};

export function HomePage() {
  const [operation, setOperation] = useState<OperationState>('initial');
  const [prices, setPrices] = useState<PriceResponse>(EMPTY_PRICES);
  const [criteria, setCriteria] = useState<QueryCriteria>({ search: '', sortOrder: 'name' });
  const favoriteIds = useFavoritesStore((state) => state.favoriteIds);
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [simulated, setSimulated] = useState(false);
  const requestSequence = useRef(0);

  const loadPrices = useCallback(() => {
    const requestId = ++requestSequence.current;
    setSimulated(false);
    setOperation('loading');
    setErrorMessage('');

    void fetchPrices()
      .then((data) => {
        if (requestId !== requestSequence.current) return;
        setPrices(data);
        setUpdatedAt(new Date());
        setOperation(Object.keys(data).length > 0 ? 'result' : 'empty');
      })
      .catch((error: unknown) => {
        if (requestId !== requestSequence.current) return;
        setPrices(EMPTY_PRICES);
        setUpdatedAt(null);
        setErrorMessage(`No se pudieron obtener los precios. ${describeFetchError(error)}`);
        setOperation('error');
      });
  }, []);

  const handleConsult = useCallback(
    (nextCriteria: QueryCriteria) => {
      setCriteria(nextCriteria);
      loadPrices();
    },
    [loadPrices],
  );


  const { pricedCoins, visibleCoins } = useMemo(() => {
    const available = COINS.flatMap((coin) => {
      const price = prices[coin.id];
      return price ? [{ ...coin, price: price.usd }] : [];
    });
    const normalizedSearch = criteria.search.trim().toLowerCase();
    const filtered = available.filter(
      (coin) =>
        normalizedSearch.length === 0 ||
        coin.name.toLowerCase().includes(normalizedSearch) ||
        coin.symbol.toLowerCase().includes(normalizedSearch) ||
        coin.id.includes(normalizedSearch),
    );
    const sorted = [...filtered].sort((first, second) => {
      if (criteria.sortOrder === 'price-desc') return second.price - first.price;
      if (criteria.sortOrder === 'price-asc') return first.price - second.price;
      return first.name.localeCompare(second.name, 'es');
    });

    return { pricedCoins: available, visibleCoins: sorted };
  }, [criteria, prices]);

  const realRequestPending = operation === 'loading' && !simulated;

  let statusMessage = 'Sin consultar · Completá los criterios y presioná “Consultar precios”.';
  if (operation === 'loading') {
    statusMessage = simulated
      ? 'Simulación · Solicitud en curso. No hay una consulta real activa.'
      : 'Consultando · Estamos obteniendo los precios.';
  } else if (operation === 'error') {
    statusMessage = errorMessage;
  } else if (operation === 'empty') {
    statusMessage = simulated
      ? 'Simulación · Sin resultados. No se recibieron precios.'
      : 'Sin resultados. La API respondió correctamente, pero no informó precios.';
  } else if (operation === 'result') {
    if (visibleCoins.length === 0) {
      statusMessage = `Consulta completada · Ningún registro coincide con “${criteria.search}”.`;
    } else {
      statusMessage = `${simulated ? 'Simulación · Datos de ejemplo. ' : 'Consulta completada · '}${visibleCoins.length} de ${pricedCoins.length} resultados visibles.`;
    }
  }

  function simulate(state: DemoState): void {
    requestSequence.current += 1;
    setErrorMessage('');
    setUpdatedAt(null);

    if (state === 'initial') {
      setSimulated(false);
      setPrices(EMPTY_PRICES);
      setOperation('initial');
      return;
    }

    setSimulated(true);
    if (state === 'loading') {
      setPrices(EMPTY_PRICES);
      setOperation('loading');
    } else if (state === 'result') {
      setPrices({ bitcoin: { usd: 65000 }, ethereum: { usd: 3200 }, solana: { usd: 145 } });
      setOperation('result');
    } else if (state === 'empty') {
      setPrices(EMPTY_PRICES);
      setOperation('empty');
    } else {
      setPrices(EMPTY_PRICES);
      setErrorMessage(
        'Simulación · No se pudo conectar con el servicio. Podés volver a intentar con la API real.',
      );
      setOperation('error');
    }
  }

  return (
    <>
      <section className="intro" aria-labelledby="titulo">
        <p className="eyebrow">EL MERCADO, EN UNA MIRADA</p>
        <h1 id="titulo">
          Tomale el pulso
          <br />a las criptomonedas.
        </h1>
        <p className="lead">
          Consultá el precio actual de Bitcoin, Ethereum y Solana. Información clara, expresada en
          dólares estadounidenses.
        </p>
      </section>

      <section
        className="dashboard"
        aria-labelledby="consulta-titulo"
        aria-busy={operation === 'loading'}
      >
        <div className="section-heading">
          <div>
            <p className="eyebrow">CONSULTA PÚBLICA</p>
            <h2 id="consulta-titulo">Precios de criptomonedas</h2>
          </div>
          <span className="currency">Moneda: USD</span>
        </div>

        <SearchControls pending={realRequestPending} onConsult={handleConsult} />
        <OperationStatus state={operation} message={statusMessage} onRetry={loadPrices} />

        {operation === 'result' && visibleCoins.length === 0 ? (
          <div className="empty-filter">
            No hay coincidencias para el criterio aplicado. Probá con otro nombre o símbolo.
          </div>
        ) : null}

        {operation === 'result' ? (
          <CryptoList
            coins={visibleCoins}
            totalAvailable={pricedCoins.length}
            favoriteIds={favoriteIds}
            onToggleFavorite={toggleFavorite}
          />
        ) : null}

        <p className="timestamp">
          {simulated
            ? 'SIMULACIÓN · Precios ficticios para comprobar la interfaz'
            : updatedAt
              ? `Consulta realizada: ${formatDateTime(updatedAt)} · Fuente: CoinGecko`
              : 'Fuente: CoinGecko · Sin actualización todavía'}
        </p>
      </section>

      <aside className="note">
        <span aria-hidden="true">ⓘ</span>
        <p>
          Un precio, un momento. Los valores pueden cambiar entre consultas y se muestran con fines
          informativos.
        </p>
      </aside>

      <InterfaceStateTester disabled={realRequestPending} onSimulate={simulate} />
    </>
  );
}
