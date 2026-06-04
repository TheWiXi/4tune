import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Servidor de desarrollo en localhost → el navegador permite getUserMedia (micrófono)
// sin necesidad de HTTPS. `npm run dev` abre el afinador en tiempo real.
export default defineConfig({
  // Ruta base en producción: el sitio se publica en https://thewixi.github.io/4tune/
  // Sin esto, las rutas de los assets apuntarían a la raíz y la página saldría en blanco.
  base: '/4tune/',
  plugins: [react()],
  server: { port: 5173, open: true },
});
