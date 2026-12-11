import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Root } from './Root';
import { captureAttribution } from './lib/attribution';
import './fonts.css';
import './index.css';

// First-touch campaign capture - runs once per visit, before any form can
// post. Session-scoped, no cookies, nothing personal.
captureAttribution();

/* Pages are prerendered at build (scripts/prerender.mjs), so #root usually
   arrives filled with the page's HTML: hydrate it. The empty shell (unknown
   routes, local dev) is rendered from scratch. */
const container = document.getElementById('root');
const tree = <Root Router={BrowserRouter} />;
if (container.hasChildNodes()) ReactDOM.hydrateRoot(container, tree);
else ReactDOM.createRoot(container).render(tree);
