import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Las llamadas a /api van a la API local (evita problemas de CORS)
    proxy: { '/api': 'http://localhost:3000' },
    // Permite abrir la app desde el celular con el túnel (pnpm tunel)
    allowedHosts: ['.trycloudflare.com'],
  },
  // Versión compilada (PWA instalable): pnpm build y luego pnpm --filter @muchotexto/web preview
  preview: {
    port: 4173,
    proxy: { '/api': 'http://localhost:3000' },
    allowedHosts: ['.trycloudflare.com'],
  },
});
