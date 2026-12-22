import { m as motion } from 'framer-motion';
import { useReducedMotion } from '../../../lib/useReducedMotion';

/* SplitText — headline words rise in, one by one, when scrolled into view.
   Technique: ReactBits "Split Text" (MIT), kept on framer-motion only.
   `words` = [{ t: 'plain words', accent: 'optional classes on that unit' }].
   The words are aria-hidden (one span per word would read badly); the
   heading's accessible text is a single sr-only copy of the sentence.
   (aria-label on a plain <span> is ignored: generic elements cannot be
   named.) */
export function SplitText({ words, className = '', tag: Tag = 'h1', step = 0.055 }) {
  const reduced = useReducedMotion();

  let cursor = 0;
  return (
    <Tag className={className}>
      <span className="sr-only">{words.map((w) => w.t).join(' ')}</span>
      <motion.span
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-40px' }}
        variants={{ hidden: {}, show: {} }}
        aria-hidden
        className="block"
      >
        {words.map((w) => (
          <span key={w.t} className={w.accent || undefined}>
            {w.t.split(/\s+/).filter(Boolean).map((word) => {
              const i = cursor++;
              return (
                <motion.span
                  key={`${w.t}-${word}`}
                  className="inline-block will-change-transform"
                  variants={{
                    hidden: { opacity: 0, y: reduced ? 0 : 16 },
                    show: {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: i * step },
                    },
                  }}
                >
                  {word}
                  {'\u00A0'}
                </motion.span>
              );
            })}
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}