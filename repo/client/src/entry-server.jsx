/* Build-time renderer (not shipped to the browser). scripts/prerender.mjs
   loads the SSR build of this file and calls render() once per route. */
import { Writable } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { Root } from './Root';

export function render(url) {
  const helmetContext = {};
  return new Promise((resolve, reject) => {
    let html = '';
    const sink = new Writable({
      write(chunk, _enc, done) { html += chunk.toString(); done(); },
      final(done) { resolve({ html, helmet: helmetContext.helmet }); done(); },
    });
    const stream = renderToPipeableStream(
      <Root Router={StaticRouter} routerProps={{ location: url }} helmetContext={helmetContext} />,
      {
        // Wait for every lazy route chunk, so the HTML holds the whole page.
        onAllReady() { stream.pipe(sink); },
        onShellError: reject,
        onError(err) { reject(err); },
      },
    );
  });
}


export { staticRoutes, apiRoutes } from './data/prerenderRoutes';
