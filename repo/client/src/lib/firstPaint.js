/* True until the app has mounted once. The prerendered HTML (and the
   hydration render that must match it) shows the first page at rest, so its
   content is visible before JavaScript runs and nothing shifts on hydrate;
   only client-side navigations after that play the page transition. */
let firstPaint = true;

export const isFirstPaint = () => firstPaint;
export const markPainted = () => { firstPaint = false; };
