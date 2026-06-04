import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Servidor de desarrollo en localhost → el navegador permite getUserMedia (micrófono)
// sin necesidad de HTTPS. `npm run dev` abre el afinador en tiempo real.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, open: true },
});
