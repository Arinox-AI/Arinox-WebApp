import React from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';
import { LazyMotion } from 'framer-motion';
import App from './App';

/* The one component tree both renderers use: main.jsx (browser, with
   BrowserRouter) and entry-server.jsx (build-time prerender, with
   StaticRouter). Keeping it shared is what makes hydration match. */

// Animation features load after first paint (see lib/motionFeatures.js).
const loadMotionFeatures = () => import('./lib/motionFeatures').then((mod) => mod.default);

export function Root({ Router, routerProps, helmetContext }) {
  return (
    <React.StrictMode>
      <HelmetProvider context={helmetContext}>
        <LazyMotion features={loadMotionFeatures}>
          <Router {...routerProps}>
            <App />
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: '#FFFDF9',
                  color: '#1F1A12',
                  border: '1px solid #DDD8CF',
                  fontWeight: 500,
                },
              }}
            />
          </Router>
        </LazyMotion>
      </HelmetProvider>
    </React.StrictMode>
  );
}
