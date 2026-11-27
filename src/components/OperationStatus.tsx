import type { OperationState } from '../types';

interface OperationStatusProps {
  state: OperationState;
  message: string;
  onRetry: () => void;
}

export function OperationStatus({ state, message, onRetry }: OperationStatusProps) {
  return (
    <div className="operation-status">
      <div className="status" data-state={state} role="status" aria-live="polite" aria-atomic="true">
        {message}
      </div>
      {state === 'error' ? (
        <button className="secondary" type="button" onClick={onRetry}>
          Volver a intentar
        </button>
      ) : null}
    </div>
  );
}
