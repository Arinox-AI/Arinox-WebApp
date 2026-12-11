/* framer-motion animation features, loaded after first paint. The site
   renders `m` components (imported as `motion`) inside <LazyMotion> in
   main.jsx, so the entry bundle carries only the small renderer; this chunk
   (animate, variants, exit, whileInView, hover/tap) follows async.
   Nothing on the site uses drag or layout animations, so domAnimation is
   enough; switch to domMax if that changes. */
export { domAnimation as default } from 'framer-motion';
