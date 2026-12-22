import { useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { useMotionPause } from '../../lib/useMotionPause'

/* One cell of a joined panel. Cells still below the fold wait dimmed and rise
   into place as they are reached; `turn` staggers neighbours. Without script,
   or with reduced motion, they are simply there. */
export function PanelCell({ as: Tag = 'li', turn = 0, className = '', children, ...rest }) {
  const ref = useRef(null)
  const seen = useInView(ref, { margin: '100000px 0px -12% 0px', once: true })
  const [waiting, setWaiting] = useState(false)
  useEffect(() => {
    if (ref.current.getBoundingClientRect().top > window.innerHeight * 0.7) setWaiting(true)
  }, [])
  return (
    <Tag ref={ref} className={`hm-cell ${className}`} data-off={(waiting && !seen) || undefined} style={{ '--turn': turn }} {...rest}>
      {children}
    </Tag>
  )
}

const MACHINES = [
  ['/images/commandcore/commandcore-m1-800.webp', ''],
  ['/images/commandcore/commandcore-xl2-800.webp', 'CommandCore appliances, from desk size to tower'],
  ['/images/commandcore/commandcore-s1-800.webp', ''],
]

/* The real CommandCore range. A band of light crosses each machine, cut to its outline. */
export function MachineRange() {
  const [paused] = useMotionPause()
  return (
    <div className="hm-range" data-paused={paused || undefined}>
      {MACHINES.map(([src, alt], i) => (
        <span key={src} style={{ '--i': i, '--cut': `url(${src})` }}>
          <img src={src} alt={alt} width="800" height="800" loading="lazy" decoding="async" />
        </span>
      ))}
    </div>
  )
}
