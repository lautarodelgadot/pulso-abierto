export type DemoState = 'initial' | 'loading' | 'result' | 'empty' | 'error';

interface InterfaceStateTesterProps {
  disabled: boolean;
  onSimulate: (state: DemoState) => void;
}

export function InterfaceStateTester({ disabled, onSimulate }: InterfaceStateTesterProps) {
  return (
    <details className="testing">
      <summary>Comprobar estados de la interfaz</summary>
      <p>
        Estas simulaciones son locales y no representan precios actuales. Para consultar la API,
        usá el botón “Consultar precios”.
      </p>
      <div className="test-controls">
        <button type="button" disabled={disabled} onClick={() => onSimulate('loading')}>
          Simular carga
        </button>
        <button type="button" disabled={disabled} onClick={() => onSimulate('result')}>
          Simular resultado
        </button>
        <button type="button" disabled={disabled} onClick={() => onSimulate('empty')}>
          Simular vacío
        </button>
        <button type="button" disabled={disabled} onClick={() => onSimulate('error')}>
          Simular error
        </button>
        <button type="button" disabled={disabled} onClick={() => onSimulate('initial')}>
          Restablecer inicio
        </button>
      </div>
    </details>
  );
}
