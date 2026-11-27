# Pulso Abierto — React, TypeScript y Zustand

Aplicación web responsiva para consultar precios de Bitcoin, Ethereum y Solana en dólares estadounidenses (USD). Evoluciona la versión del módulo 2 incorporando favoritos globales persistentes con Zustand y pruebas automatizadas.

## API utilizada

- CoinGecko API, método GET.
- Endpoint base: `https://api.coingecko.com/api/v3/simple/price`
- Parámetros utilizados: `ids=bitcoin,ethereum,solana` y `vs_currencies=usd`.
- La aplicación final no usa respuestas simuladas para la consulta real; las simulaciones locales de estados están identificadas como tales.
- Las pruebas automatizadas no realizan solicitudes reales a CoinGecko.

## Instalación, ejecución y pruebas

Requisitos: Node.js compatible con Vite y npm.

```sh
npm ci
npm run dev
```

Abrir la dirección indicada por Vite, normalmente `http://127.0.0.1:5173/`.

Comandos declarados:

```sh
npm run typecheck  # análisis de tipos sin emitir archivos
npm test           # pruebas automatizadas con Vitest y Testing Library
npm run test:watch # pruebas en modo observación
npm run build      # typecheck + compilación de producción
npm run preview    # servidor local para la compilación
```

## Organización

- `src/main.tsx`: punto de entrada React.
- `src/App.tsx`: estructura general y rutas.
- `src/pages/HomePage.tsx`: coordinación de consulta, criterios y estados de operación.
- `src/pages/CoinDetailPage.tsx`: detalle reconstruido desde la URL y control de favorito.
- `src/pages/NotFoundPage.tsx`: direcciones sin coincidencia.
- `src/components/SearchControls.tsx`: formulario controlado y validación con Zod.
- `src/components/OperationStatus.tsx`: comunicación de estados y reintento.
- `src/components/CryptoList.tsx` y `CryptoCard.tsx`: colección y tarjeta reutilizable.
- `src/stores/favoritesStore.ts`: estado global de favoritos con Zustand, persistencia local y saneamiento de identificadores rehidratados.
- `src/services/coinGecko.ts`: comunicación externa con Fetch, validación y transformación de datos.
- `src/**/*.test.*`: pruebas de favoritos, consulta, error/reintento, detalle, persistencia y servicio.
- `capturas/`: evidencia visual de las vistas y de persistencia/diagnóstico.
- `documentacion/`: informe fuente, evidencia y comprobaciones.

## Favoritos persistentes

Los favoritos se administran con un store tipado de Zustand. El listado y el detalle utilizan selectores para leer únicamente la información necesaria. La actualización agrega o quita identificadores sin mutar el arreglo anterior. La persistencia usa `localStorage` bajo la clave `pulso-abierto-favoritos` y guarda solamente `favoriteIds`; no guarda carga, errores, precios ni criterios de consulta.

La cantidad de favoritos se calcula a partir de la colección existente. Al rehidratarse, los identificadores persistidos se filtran para conservar únicamente valores admitidos (`bitcoin`, `ethereum`, `solana`) y eliminar duplicados.

## Pruebas incluidas

- Marcar y desmarcar favoritos en el listado.
- Carga seguida de resultado exitoso.
- Error comprensible y recuperación mediante reintento.
- Representación y actualización del favorito desde el detalle.
- Actualización inmutable y persistencia selectiva del store.
- Recuperación segura ante identificadores inválidos persistidos.
- Servicio con respuesta HTTP exitosa y respuesta con `ok: false`.
