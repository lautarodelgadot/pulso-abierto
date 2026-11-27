import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="dashboard not-found-detail" aria-labelledby="pagina-inexistente">
      <p className="eyebrow">ERROR 404</p>
      <h1 id="pagina-inexistente">La página solicitada no existe.</h1>
      <p>La dirección no coincide con ninguna vista disponible de Pulso Abierto.</p>
      <Link className="primary-link" to="/">
        Volver a la consulta principal
      </Link>
    </section>
  );
}
