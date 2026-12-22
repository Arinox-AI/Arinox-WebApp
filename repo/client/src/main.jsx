import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import App from './App';
import { AppToaster } from './components/site/AppToaster';
import { ErrorBoundary } from './components/site/ErrorBoundary';
import { captureAttribution } from './lib/attribution';
import { startSiteHealth } from './lib/siteHealth';
import './fonts.css';
import './index.css';
import './home-tokens.css';
import './home.css';

// First-touch campaign capture - runs once per visit, before any form can
// post. Session-scoped, no cookies, nothing personal.
captureAttribution();
startSiteHealth();

const tree = (
  <React.StrictMode>
    <ErrorBoundary>
      <HelmetProvider>
        <BrowserRouter>
          <App />
          <AppToaster />
        </BrowserRouter>
      </HelmetProvider>
    </ErrorBoundary>
  </React.StrictMode>
);

// Prerendered pages (scripts/prerender.mjs) ship their markup in #root:
// hydrate it so the page never flashes empty. The bare shell (blog posts,
// local dev) has an empty root and renders from scratch.
const root = document.getElementById('root');
if (root.hasChildNodes()) {
  ReactDOM.hydrateRoot(root, tree);
} else {
  ReactDOM.createRoot(root).render(tree);
}
