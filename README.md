# Pulso Abierto

Aplicación web responsiva para consultar precios actuales de Bitcoin, Ethereum y Solana en dólares estadounidenses (USD). Permite filtrar y ordenar resultados, acceder al detalle de cada criptomoneda y conservar favoritos entre vistas y recargas.

## Tecnologías principales

- React
- TypeScript
- Vite
- React Router
- Zustand con persistencia local
- Zod
- Fetch API
- Vitest y Testing Library

La información se obtiene de CoinGecko mediante `https://api.coingecko.com/api/v3/simple/price` con los identificadores `bitcoin`, `ethereum` y `solana`.

## Instalación

Requisito: Node.js compatible con Vite y npm.

```sh
npm ci
```

## Ejecutar en desarrollo

```sh
npm run dev
```

Vite indicará la dirección local, normalmente `http://127.0.0.1:5173/`.

## Ejecutar pruebas

```sh
npm test
```

Las pruebas usan Vitest, jsdom, Testing Library y `user-event`. No realizan solicitudes reales a CoinGecko.

## Generar el build productivo

```sh
npm run build
```

El comando ejecuta primero la verificación de tipos con TypeScript y luego genera la versión productiva en `dist/`.

## Comprobar el build con preview

```sh
npm run preview
```

El preview sirve localmente el contenido compilado en `dist/`.

## Variables de entorno

El proyecto no utiliza variables de entorno. La API de CoinGecko se consume públicamente desde la capa de servicios y no requiere credenciales para esta versión.

## Aplicación publicada

- Repositorio: https://github.com/lautarodelgadot/pulso-abierto
- URL pública en Vercel: https://pulso-abierto-react-tan.vercel.app

## Mejora de mantenibilidad realizada

- **Problema identificado:** `HomePage` concentraba la coordinación de consultas y también la presentación completa del panel de simulaciones de interfaz.
- **Cambio realizado:** el panel se extrajo al componente `src/components/InterfaceStateTester.tsx`, manteniendo en `HomePage` únicamente el estado y la lógica que ese panel invoca.
- **Comprobación:** `npm run typecheck`, `npm test`, `npm run build` y una verificación automatizada en Chrome sobre desarrollo y preview productivo confirmaron que no hubo regresiones.

## Verificación final

- `npm test`: 4 archivos y 9 pruebas correctas.
- `npm run build`: compilación generada correctamente.
- `npm run preview`: comprobado en Chrome; consulta, navegación, favoritos, formulario, rutas directas y comportamiento responsive sin errores bloqueantes de consola.
- Despliegue en Vercel: realizado correctamente en https://pulso-abierto-react-tan.vercel.app.
- Verificación pública: la aplicación cargó, la consulta real a CoinGecko funcionó, la navegación al detalle y la recarga directa de `/criptomonedas/bitcoin` funcionaron, los favoritos se conservaron y el comportamiento responsivo se mantuvo.
- Fecha de verificación: 27/11/2026.
