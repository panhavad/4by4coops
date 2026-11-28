import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';

const server = `localhost:${process.env.PORT || 8080}`;
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

export default defineConfig({
  root: '.',
  publicDir: 'public',
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __APP_BUILD__: JSON.stringify(process.env.VITE_APP_BUILD || 'dev'),
  },
  build: {
    outDir: 'dist',
    target: 'es2022',
    chunkSizeWarningLimit: 800,
  },
  server: {
    host: true,
    proxy: {
      '/ws': { target: `ws://${server}`, ws: true },
      '/version': `http://${server}`,
    },
  },
});
