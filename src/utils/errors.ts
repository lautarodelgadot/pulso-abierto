export function describeFetchError(error: unknown): string {
  if (error instanceof Error && error.name === 'AbortError') {
    return 'La consulta tardó demasiado.';
  }
  if (error instanceof TypeError) {
    return 'Revisá tu conexión a Internet o intentá más tarde.';
  }
  if (error instanceof Error) return error.message;
  return 'Ocurrió un problema inesperado.';
}
