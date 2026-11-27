# Informe técnico — Actividad 3

> Pulso Abierto: estado global con Zustand, persistencia, servicios y pruebas automatizadas

## 1. Análisis de ubicación del estado

| Dato | Dónde se utiliza | Ubicación elegida y justificación |
| --- | --- | --- |
| Término de búsqueda o filtro | SearchControls y colección visible de HomePage | Los valores escritos permanecen locales en el formulario controlado; el criterio válido se eleva a HomePage porque interviene en el cálculo compartido de visibleCoins. No es global porque no afecta al detalle. |
| Favoritos | Listado, detalle y persistencia local | Estado global con Zustand. Dos rutas independientes deben representar y modificar la misma selección, y además debe conservarse al recargar. |
| Apertura o expansión del elemento details de simulaciones | Sólo el panel “Comprobar estados” | Estado local del propio elemento/ navegador. No incide en otras vistas ni en datos, por lo que no se trasladó al store. |
| Datos recuperados desde la API | HomePage o CoinDetailPage y sus componentes próximos | Estado local de la página que coordina la consulta, compartido hacia abajo mediante props. No se globaliza porque listado y detalle tienen necesidades independientes. |
| Estado de carga y error | HomePage o CoinDetailPage y OperationStatus | Estado local de cada operación. No se persiste ni se comparte globalmente: representa un momento transitorio de una consulta. |
| Cantidad de resultados visibles | Encabezado de resultados | Dato derivado de visibleCoins. Se calcula al renderizar y no se almacena como estado independiente. |

La cantidad de favoritos también es derivada de favoriteIds. No se creó un contador separado porque podría quedar desincronizado.

## 2. Zustand y persistencia

El store tipado `src/stores/favoritesStore.ts` contiene `favoriteIds` y la acción `toggleFavorite`. La actualización es inmutable: para quitar se usa filter y para agregar se crea un arreglo nuevo con spread. HomePage usa el selector `state.favoriteIds` porque debe comprobar cada tarjeta y calcular el contador; CoinDetailPage usa un selector booleano para saber únicamente si la criptomoneda de la URL está marcada. Ambos obtienen la acción mediante selector.

La persistencia utiliza el middleware persist de Zustand con la clave `pulso-abierto-favoritos`. `partialize` guarda solamente `favoriteIds`; no se almacenan precios, carga, errores ni criterios. Registro observado en almacenamiento del navegador:

```text
Después de marcar Bitcoin: {"state":{"favoriteIds":["bitcoin"]},"version":0}
Después de recargar detalle: {"state":{"favoriteIds":["bitcoin"]},"version":0}
Después de desmarcar y recargar: {"state":{"favoriteIds":[]},"version":0}
```

Las capturas `07-favorito-detalle-antes-recarga.png` y `08-favorito-detalle-despues-recarga.png` muestran que el detalle continúa marcado después de recargar. Al rehidratar, el store filtra identificadores desconocidos y duplicados; sólo admite bitcoin, ethereum y solana.

## 3. Capa de servicios y consulta

`src/services/coinGecko.ts` sigue siendo la única capa que conoce la dirección de CoinGecko. Construye la consulta, ejecuta fetch, comprueba `response.ok`, procesa JSON, valida la estructura recibida como unknown y devuelve datos tipados (`PriceResponse` o `CoinPrice`). Las respuestas parciales conservan únicamente precios válidos; los errores HTTP, de red o de tiempo de espera producen mensajes comprensibles.

HomePage mantiene representaciones de carga, resultado, ausencia de datos y error con reintento. Una secuencia de solicitudes evita aplicar una respuesta vieja si se inicia otra consulta. CoinDetailPage obtiene el identificador desde la URL y usa useEffect con dependencias y una bandera de limpieza para no aplicar resultados después de desmontar o cambiar de registro.

## 4. Pruebas automatizadas

Se configuraron Vitest, jsdom, Testing Library, user-event y jest-dom. El comando es `npm test`. Las pruebas no realizan solicitudes reales a CoinGecko: el servicio se simula con vi.mock y fetch se reemplaza en las pruebas del servicio.

```text
9 pruebas en 4 archivos — resultado final: todas correctas
```

Casos implementados:

- Favoritos: marcar y desmarcar Bitcoin en el listado, comprobando el cambio visible y el contador.
- Consulta: carga seguida de resultado exitoso con tres criptomonedas.
- Error y recuperación: error de red simulado, mensaje comprensible, acción “Volver a intentar” y posterior resultado.
- Detalle: el favorito global se representa y se modifica desde la página de detalle.
- Store: agregar/quitar de manera inmutable, persistir únicamente favoriteIds y descartar identificadores inválidos persistidos.
- Servicio: respuesta HTTP exitosa con la forma utilizada por la aplicación y respuesta con ok: false.

Las consultas de Testing Library utilizan roles, nombres accesibles y etiquetas; las interacciones se realizan con user-event.

## 5. Diagnóstico técnico con ayuda de IA

Situación reproducida de manera controlada: se escribió manualmente `{"state":{"favoriteIds":["doge"]},"version":0}` en localStorage y se recargó la aplicación. Esperaba que un identificador no admitido no contara como favorito. Ocurrió que el encabezado mostraba “1 favorito”, aunque ninguna tarjeta correspondía a doge. La evidencia se obtuvo desde almacenamiento del navegador y quedó registrada en `documentacion/evidencia-persistencia.txt` y en `09-diagnostico-persistencia-antes.png`.

Hipótesis inicial: la rehidratación del middleware persist confiaba en la forma del dato guardado y copiaba cualquier string a favoriteIds. Información proporcionada a la IA: el fragmento del store, el JSON persistido y el texto visible del contador. Consulta realizada: “Interpretá este problema de persistencia de Zustand y proponé una corrección acotada que no altere favoritos válidos ni agregue migraciones innecesarias”.

La propuesta recibida fue validar el estado rehidratado en `merge`, filtrar contra los identificadores admitidos y conservar el estado actual si la estructura no contiene favoriteIds. Acepté esa corrección y añadí eliminación de duplicados. Rechacé implementar versionado o migraciones porque la consigna los declara no obligatorios y el caso se resuelve con saneamiento puntual.

Después del cambio, la misma reproducción mostró “0 favoritos” y la captura `10-diagnostico-persistencia-despues.png`. También se agregó una prueba automatizada que rehidrata `['doge', 'bitcoin', 'bitcoin']` y comprueba que sólo queda `['bitcoin']`. La corrección quedó verificada con `npm run typecheck`, `npm test` y ejecución en Chrome.

## 6. Verificaciones y evidencias

- `npm run typecheck`: sin errores.
- `npm test`: 4 archivos y 9 pruebas correctas.
- `npm run build`: compilación correcta.
- Ejecución con `npm run dev`: correcta.
- Persistencia válida comprobada al marcar, recargar, desmarcar y recargar.
- Sincronización comprobada entre listado y detalle.
- Acceso directo a detalle, detalle inexistente y página 404 comprobados.
- Navegación inicial por teclado y foco visible comprobados.
- Anchos 320, 390, 768 y 1440 píxeles sin desbordamiento horizontal.

## Anexo de capturas

`01-inicio.png`, `02-validacion.png`, `03-listado-favorito.png`, `04-detalle-favorito.png`, `05-detalle-inexistente.png`, `06-movil-listado.png`, `07-favorito-detalle-antes-recarga.png`, `08-favorito-detalle-despues-recarga.png`, `09-diagnostico-persistencia-antes.png` y `10-diagnostico-persistencia-despues.png`.
