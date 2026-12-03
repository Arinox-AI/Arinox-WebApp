/* Build-time prerender entry (vite build --ssr). Renders one route to HTML so
   every static page ships real content, links and per-page <head> tags in its
   first response: crawlers that never run JavaScript (GPTBot, ClaudeBot,
   PerplexityBot, link-preview bots) read the page, and the browser hydrates
   the same markup instead of painting an empty shell. Never imported by the
   client bundle. */
import { StrictMode } from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { HelmetProvider } from 'react-helmet-async';
import { Writable } from 'node:stream';
import App from './App';
import { AppToaster } from './components/site/AppToaster';
import { STATIC_ROUTES, CASE_STUDY_ROUTES, BLOG_ROUTES, NOT_FOUND_ROUTE } from './prerenderRoutes';

export { STATIC_ROUTES, CASE_STUDY_ROUTES, BLOG_ROUTES, NOT_FOUND_ROUTE };

export function render(url) {
  const helmetContext = {};
  const app = (
    <StrictMode>
      <HelmetProvider context={helmetContext}>
        <StaticRouter location={url}>
          <App />
          <AppToaster />
        </StaticRouter>
      </HelmetProvider>
    </StrictMode>
  );

  return new Promise((resolve, reject) => {
    let html = '';
    const sink = new Writable({
      write(chunk, _enc, cb) { html += chunk.toString(); cb(); },
    });
    sink.on('finish', () => resolve({ html, helmet: helmetContext.helmet }));
    const stream = renderToPipeableStream(app, {
      // Wait for every lazy page chunk so the output is the full page, not the loader.
      onAllReady() { stream.pipe(sink); },
      onShellError: reject,
      onError(err) { reject(err); },
    });
  });
}
