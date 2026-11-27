const usdFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'USD',
});

export function formatUsd(value: number): string {
  return usdFormatter.format(value);
}

export function formatDateTime(date: Date): string {
  return date.toLocaleString('es-AR');
}
