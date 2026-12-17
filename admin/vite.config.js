import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const { API_PROXY_TARGET = 'http://localhost:4000' } = loadEnv(mode, import.meta.dirname, 'API_');
  // Same-origin paths in the browser, forwarded to the API. Images use relative URLs too.
  const proxy = Object.fromEntries(
    ['/api', '/uploads', '/static'].map((route) => [route, API_PROXY_TARGET]),
  );
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      // Design tokens, base components and helpers come from the patient site, so both look the same
      alias: { '@site': path.resolve(import.meta.dirname, '../frontend/src') },
    },
    build: {
      rolldownOptions: {
        output: {
          // Libraries change rarely, so they get their own long-lived cache entries
          codeSplitting: {
            groups: [
              {
                name: 'react',
                test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
              },
              { name: 'motion', test: /node_modules[\\/](framer-motion|motion-)/ },
            ],
          },
        },
      },
    },
    server: { port: 5174, strictPort: true, proxy },
    preview: { port: 5174, strictPort: true, proxy },
  };
});
