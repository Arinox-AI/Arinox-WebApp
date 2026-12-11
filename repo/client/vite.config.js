import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The SSR build (scripts/prerender.mjs input) keeps node_modules external, so
// the vendor chunk split only applies to the browser build.
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  assetsInclude: ['**/*.JPG', '**/*.avif'],
  // CJS packages whose named exports Node cannot resolve from the SSR bundle.
  ssr: { noExternal: ['react-helmet-async'] },
  server: {
    port: 5173,
    strictPort: true,
    host: true,
    proxy: {
      '/api':         { target: 'http://localhost:5000', changeOrigin: true },
      '/sitemap.xml': { target: 'http://localhost:5000', changeOrigin: true },
      '/robots.txt':  { target: 'http://localhost:5000', changeOrigin: true },
    },
  },
  build: {
    chunkSizeWarningLimit: 700,
    // scripts/prerender.mjs reads dist/.vite/manifest.json to preload each
    // route's page chunk (browser build only).
    manifest: !isSsrBuild,
    rollupOptions: isSsrBuild ? {} : {
      output: {
        // Browser build only: the SSR build (prerender) keeps deps external.
        manualChunks: isSsrBuild ? undefined : {
          'vendor-react':  ['react', 'react-dom', 'react-router-dom'],
          'vendor-misc':   ['axios'],
        },
      },
    },
  },
}));
