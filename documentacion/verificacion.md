# Verificación de la Actividad 3

Fecha de verificación local: 27/11/2026.

## Comandos ejecutados

| Comando | Resultado |
| --- | --- |
| `npm test` | Correcto: 4 archivos de prueba y 9 pruebas pasadas. Duración aproximada: 1,58 s. |
| `npm run typecheck` | Correcto: TypeScript sin errores (`tsc --noEmit`). |
| `npm run build` | Correcto: 135 módulos transformados; compilación de producción generada en `dist/`. |
| `npm run dev` | Correcto: servidor de Vite iniciado en `http://127.0.0.1:5173/` para verificación en Chrome. |
| `npm ci` desde el contenido extraído del ZIP | Correcto: 101 paquetes instalados, 0 vulnerabilidades reportadas por npm. |
| `npm test` desde el contenido extraído del ZIP | Correcto: 4 archivos y 9 pruebas pasadas. |
| `npm run build` desde el contenido extraído del ZIP | Correcto: compilación de producción generada. |

Nota: el servidor de desarrollo se detuvo después de la verificación. Para revisarlo nuevamente, ejecutar `npm ci` y luego `npm run dev`.

## Cobertura de pruebas automatizadas

- **Favoritos en el listado**: al marcar Bitcoin cambian la acción visible, la representación de la tarjeta y el contador; al desmarcar vuelve al estado anterior.
- **Consulta exitosa**: se muestra carga y luego el resultado con Bitcoin, Ethereum y Solana.
- **Error y recuperación**: una falla de red simulada muestra un mensaje comprensible y la acción “Volver a intentar”; al reintentar se obtiene resultado correcto.
- **Detalle**: la acción de favorito corresponde al estado global y al modificarla se actualiza su texto.
- **Store**: las operaciones agregan/quitan sin mutar el arreglo anterior; se persiste únicamente `favoriteIds`; la rehidratación descarta identificadores inválidos y duplicados.
- **Servicio**: se comprueba una respuesta HTTP exitosa y una respuesta con `ok: false` usando fetch reemplazado.

Las pruebas consultan la interfaz por roles, nombres accesibles y etiquetas, y utilizan `user-event` para interacciones.

## Verificación funcional en Chrome

El script automatizado `verify-module3.cjs` produjo la marca final `VERIFICACION_MODULO3_OK`. Comprobó:

1. Verificación inicial del formulario con término demasiado corto y mensaje asociado al campo.
2. Consulta con respuesta controlada para evitar límites temporales de CoinGecko durante pruebas repetidas.
3. Visualización de Bitcoin, Ethereum y Solana.
4. Acción “Marcar favorito”, apariencia de tarjeta y contador `1 favorito`.
5. Navegación al detalle de Bitcoin y presencia del estado favorito.
6. Sincronización entre detalle y listado.
7. Recarga del detalle con favorito persistido.
8. Desmarcado, recarga y persistencia del arreglo vacío.
9. Acceso directo a detalle válido.
10. Mensaje para identificador válido según la ruta pero no admitido por el catálogo.
11. Página 404 en una ruta inexistente.
12. Navegación inicial por teclado y foco visible.
13. Diseño responsive en 320, 390, 768 y 1440 píxeles sin desbordamiento horizontal.

La consulta real a CoinGecko fue correcta en la verificación inicial del proyecto base. En comprobaciones repetidas se utilizaron respuestas controladas porque el servicio gratuito aplicó temporalmente HTTP 429 por frecuencia de solicitudes.

## Persistencia observada

Valores obtenidos desde `localStorage` bajo la clave `pulso-abierto-favoritos`:

```text
Después de marcar Bitcoin: {"state":{"favoriteIds":["bitcoin"]},"version":0}
Después de recargar detalle: {"state":{"favoriteIds":["bitcoin"]},"version":0}
Después de desmarcar y recargar: {"state":{"favoriteIds":[]},"version":0}
```

Sólo se persisten identificadores favoritos. No se observaron claves para `operation`, `loading`, `errorMessage`, precios ni criterios de búsqueda.

## Diagnóstico y corrección verificados

Escenario controlado: se escribió manualmente `{"state":{"favoriteIds":["doge"]},"version":0}`.

- Antes de la corrección: el contador mostraba `1 favorito` aunque ninguna tarjeta de una criptomoneda admitida estaba marcada.
- Después de la corrección: el mismo almacenamiento rehidrató `0 favoritos`.
- Regresión automatizada: `['doge', 'bitcoin', 'bitcoin']` se rehidrata como `['bitcoin']`.

## Evidencias

Capturas disponibles en `capturas/`:

- `01-inicio.png`
- `02-validacion.png`
- `03-listado-favorito.png`
- `04-detalle-favorito.png`
- `05-detalle-inexistente.png`
- `06-movil-listado.png`
- `07-favorito-detalle-antes-recarga.png`
- `08-favorito-detalle-despues-recarga.png`
- `09-diagnostico-persistencia-antes.png`
- `10-diagnostico-persistencia-despues.png`

Registro textual: `documentacion/evidencia-persistencia.txt`.
