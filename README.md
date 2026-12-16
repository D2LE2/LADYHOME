# Leydi's Home For Rent

Sitio de Leydi's Home (Davenport, FL): recorrido real por el terreno, 360°, páginas de cada hogar y recorrido por dentro del RV Eagle.

## Correr en tu computadora

```bash
npm install
npm run dev
```

Abre http://localhost:3000

## Desplegar en Vercel

1. En vercel.com → **Add New → Project** → importa `D2LE2/LADYHOME`.
2. Framework: **Next.js** (lo detecta solo). No hace falta configurar nada más.
3. **Deploy**.

## Editar hogares

Nombres, precios, cuartos, baños y estado de cada hogar: `src/lib/properties.ts`.
Fotos y videos: `public/media/`.

## Solicitudes de visita

El formulario envía a `/api/visita`. En tu computadora se guardan en `solicitudes-visita.csv`.
En Vercel ese archivo no se guarda (el servidor es de solo lectura); para recibirlas en línea hay que conectar email o WhatsApp.
