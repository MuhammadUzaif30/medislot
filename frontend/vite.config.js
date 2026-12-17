import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const CRITICAL_FONTS = [
  /fraunces-latin-full-normal.*\.woff2$/,
  /hanken-grotesk-latin-[456]00-normal.*\.woff2$/,
];

/** Preloads the fonts used above the fold, so text doesn't shift when they arrive. */
const preloadFonts = {
  name: 'preload-fonts',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (_html, { bundle }) =>
      Object.keys(bundle)
        .filter((file) => CRITICAL_FONTS.some((font) => font.test(file)))
        .map((file) => ({
          tag: 'link',
          attrs: {
            rel: 'preload',
            as: 'font',
            type: 'font/woff2',
            href: `/${file}`,
            crossorigin: '',
          },
          injectTo: 'head',
        })),
  },
};

export default defineConfig(({ mode }) => {
  const { API_PROXY_TARGET = 'http://localhost:4000' } = loadEnv(mode, import.meta.dirname, 'API_');
  // Same-origin paths in the browser, forwarded to the API. Images use relative URLs too.
  const proxy = Object.fromEntries(
    ['/api', '/uploads', '/static'].map((path) => [path, API_PROXY_TARGET]),
  );
  return {
    plugins: [react(), tailwindcss(), preloadFonts],
    build: {
      rolldownOptions: {
        output: {
          // Libraries change rarely, so they get their own long-lived cache entries
          codeSplitting: {
            groups: [
              { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|scheduler)/ },
              { name: 'motion', test: /node_modules[\\/](framer-motion|motion-|gsap|lenis)/ },
            ],
          },
        },
      },
    },
    server: { port: 5173, strictPort: true, proxy },
    preview: { port: 5173, strictPort: true, proxy },
  };
});
