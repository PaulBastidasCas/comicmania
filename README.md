# ComicMania EC · Prototipo de tienda web

Prototipo funcional en React + Vite: catálogo con stock en vivo, carrito, pago con Paymentez (simulado), registro de clientes, Club de puntos con cupones y panel de inventario.

## Ejecutar en tu computadora

```bash
npm install
npm run dev
```

Abre http://localhost:5173. El panel de la tienda está en http://localhost:5173/#/panel

## Publicar en Vercel

Opción A, desde GitHub:
1. Sube esta carpeta a un repositorio.
2. En vercel.com elige "Add New → Project" e importa el repositorio.
3. Vercel detecta Vite solo (build `npm run build`, salida `dist`). Pulsa Deploy.

Opción B, desde la terminal:
```bash
npm i -g vercel
vercel        # vista previa
vercel --prod # producción
```

## Dónde cambiar cosas

- `src/config.js`: WhatsApp, promoción (porcentaje y fecha de fin), envío, reglas del Club.
- `src/data/products.js`: catálogo inicial de ejemplo. Agrega `image: "/portadas/archivo.jpg"` a un producto para usar su foto real (guárdala en `public/portadas`).
- `src/styles.css`: colores y tipografía (variables al inicio del archivo).

## Para tener en cuenta

Es una demostración: los datos (stock, cuentas, pedidos, puntos) se guardan en el navegador con localStorage y se sincronizan entre pestañas con BroadcastChannel. En la versión de producción se conectan a una base de datos (por ejemplo Supabase con Realtime) y al botón real de Paymentez. El botón "Reiniciar demo" del panel deja todo como al inicio.
