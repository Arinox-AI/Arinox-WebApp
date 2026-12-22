import { Img } from '../ui/Img'
import { useReducedMotion } from '../../lib/useReducedMotion'
import { useMotionPause } from '../../lib/useMotionPause'

/* Customer logos gliding past in one row. The second copy closes the loop and is
   hidden from screen readers. Stops under the cursor, with the pause button, and
   with reduced motion, where the row scrolls by hand instead. */
export function LogoRow({ logos }) {
  const [paused] = useMotionPause()
  const still = useReducedMotion()
  const Row = (props) => (
    <ul {...props}>
      {logos.map((l) => (
        <li key={l.alt}>
          <Img src={l.src} alt={props['aria-hidden'] ? '' : l.alt} loading="lazy" style={{ width: l.w, height: l.h }} />
        </li>
      ))}
    </ul>
  )
  return (
    <div className="logo-row" data-paused={paused || undefined} {...(still && { tabIndex: 0, role: 'region', 'aria-label': 'Customer logos' })}>
      <div>
        {Row({})}
        {Row({ 'aria-hidden': true })}
      </div>
    </div>
  )
}
