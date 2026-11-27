import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { querySchema } from '../schemas/querySchema';
import type { QueryCriteria, SortOrder } from '../types';

interface SearchControlsProps {
  pending: boolean;
  onConsult: (criteria: QueryCriteria) => void;
}

interface FieldErrors {
  search?: string;
  sortOrder?: string;
}

export function SearchControls({ pending, onConsult }: SearchControlsProps) {
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('name');
  const [errors, setErrors] = useState<FieldErrors>({});
  const idPrefix = useId();
  const searchId = `${idPrefix}-busqueda`;
  const sortId = `${idPrefix}-orden`;
  const searchHelpId = `${searchId}-ayuda`;
  const searchErrorId = `${searchId}-error`;
  const sortErrorId = `${sortId}-error`;

  function updateSearch(value: string): void {
    setSearch(value);
    setErrors((current) => ({ ...current, search: undefined }));
  }

  function updateSortOrder(value: SortOrder): void {
    setSortOrder(value);
    setErrors((current) => ({ ...current, sortOrder: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const result = querySchema.safeParse({ search, sortOrder });

    if (!result.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (field === 'search') nextErrors.search = issue.message;
        if (field === 'sortOrder') {
          nextErrors.sortOrder = 'Seleccioná una de las opciones de ordenamiento disponibles.';
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onConsult({
      search: result.data.search.trim(),
      sortOrder: result.data.sortOrder,
    });
  }

  return (
    <form className="query-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor={searchId}>Buscar por nombre o símbolo</label>
        <input
          id={searchId}
          name="search"
          type="text"
          value={search}
          onChange={(event) => updateSearch(event.target.value)}
          placeholder="Ej.: bitcoin o BTC"
          autoComplete="off"
          aria-describedby={`${searchHelpId}${errors.search ? ` ${searchErrorId}` : ''}`}
          aria-invalid={Boolean(errors.search)}
        />
        <p className="field-help" id={searchHelpId}>
          Podés dejarlo vacío para consultar las tres criptomonedas.
        </p>
        {errors.search ? (
          <p className="field-error" id={searchErrorId} role="alert">
            {errors.search}
          </p>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor={sortId}>Ordenar resultados</label>
        <select
          id={sortId}
          name="sortOrder"
          value={sortOrder}
          onChange={(event) => updateSortOrder(event.target.value as SortOrder)}
          aria-invalid={Boolean(errors.sortOrder)}
          aria-describedby={errors.sortOrder ? sortErrorId : undefined}
        >
          <option value="name">Nombre (A-Z)</option>
          <option value="price-desc">Precio: mayor a menor</option>
          <option value="price-asc">Precio: menor a mayor</option>
        </select>
        {errors.sortOrder ? (
          <p className="field-error" id={sortErrorId} role="alert">
            {errors.sortOrder}
          </p>
        ) : null}
      </div>

      <button className="submit-button" type="submit" disabled={pending}>
        {pending ? 'Consultando…' : 'Consultar precios'} <span aria-hidden="true">↗</span>
      </button>
    </form>
  );
}
