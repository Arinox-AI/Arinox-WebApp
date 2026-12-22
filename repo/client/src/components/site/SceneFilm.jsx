import { useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { useReducedMotion } from '../../lib/useReducedMotion'
import { Img } from '../ui/Img'
import { atRest } from '../../lib/atRest'
import { useMotionPause } from '../../lib/useMotionPause'

/* A looping 3D scene (scripts/bundle-art). The still is always there; the film
   is fetched as it nears the screen and the page is at rest, plays only while visible, and obeys the
   site's pause button. With reduced motion the still is all there is. */
export function SceneFilm({ name }) {
  const box = useRef(null)
  const video = useRef(null)
  const still = useReducedMotion()
  const [paused] = useMotionPause()
  const near = useInView(box, { margin: '500px 0px', once: true })
  const seen = useInView(box, { amount: 0.15 })
  const [playing, setPlaying] = useState(false)
  const [load, setLoad] = useState(false)

  useEffect(() => (near && !still ? atRest(() => setLoad(true)) : undefined), [near, still])

  useEffect(() => {
    const el = video.current
    if (!el) return undefined
    if (seen && !paused) return atRest(() => el.play()?.catch(() => {})) // the still stays if the browser refuses
    el.pause()
    return undefined
  }, [seen, paused, load])

  return (
    <div ref={box} className="hm-film" aria-hidden="true">
      <Img src={`/images/scenes/${name}.webp`} alt="" loading="lazy" />
      {load && !still && (
        <video ref={video} src={`/images/scenes/${name}.mp4`} muted loop playsInline preload="auto" tabIndex={-1} data-playing={playing || undefined} onPlaying={() => setPlaying(true)} />
      )}
    </div>
  )
}
