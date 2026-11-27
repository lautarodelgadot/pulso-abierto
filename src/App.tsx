import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { CoinDetailPage } from './pages/CoinDetailPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <header className="site-header wrapper">
        <Link className="brand" to="/" aria-label="Pulso Abierto, inicio">
          <span className="brand-mark" aria-hidden="true">
            ↗
          </span>
          Pulso Abierto
        </Link>
        <nav className="main-nav" aria-label="Navegación principal">
          <NavLink to="/">Consulta</NavLink>
        </nav>
        <span className="header-note">Información pública, al alcance de todos.</span>
      </header>

      <main id="contenido" className="wrapper">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/criptomonedas/:id" element={<CoinDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer className="wrapper">
        <span>Pulso Abierto · Programación Web</span>
        <a href="https://www.coingecko.com/" target="_blank" rel="noopener noreferrer">
          Datos de CoinGecko (abre otra pestaña) ↗
        </a>
      </footer>
    </>
  );
}
