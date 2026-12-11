import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  assetsInclude: ['**/*.JPG', '**/*.avif'],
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
  // Prerender (SSR build): bundle CommonJS-only deps so Node can import them.
  ssr: { noExternal: ['react-helmet-async'] },
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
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
