/* Server twin of client/src/lib/contactRedirect.js: /contact is not a page, it
   redirects (308) to /get-started and keeps the query string.
     ?tab=book -> ?start=book      ?tab=message -> ?start=message
   A bare /contact lands on ?start=book (booking emails still link to it).
   Keep the two helpers in step (server/tests/api.test.js covers this one). */
function contactRedirectTarget(search = '') {
  const p = new URLSearchParams(search);
  const tab = p.get('tab');
  p.delete('tab');
  if (!p.get('start') && (tab === 'book' || tab === 'message')) p.set('start', tab);
  if (!p.get('start') && !p.get('intent')) p.set('start', 'book');
  const qs = p.toString();
  return `/get-started${qs ? `?${qs}` : ''}`;
}

module.exports = { contactRedirectTarget };
