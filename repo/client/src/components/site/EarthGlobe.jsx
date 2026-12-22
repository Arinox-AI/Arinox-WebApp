import { useEffect, useRef, useState } from 'react'
import { useElementSize } from './HalftoneBackground'

/* The hero globe: Earth drawn as a grid of dashes on a 2D canvas, sampled
   from a satellite land and elevation map (public/images/globe). It turns
   slowly and can be dragged. Still when the user prefers reduced motion. */
const MAP = '/images/globe/earth.png'
const RAD = Math.PI / 180
const TILT = 0.32
const START_LON = 72
const SPIN = 0.00006 // rad per ms
const HEIGHTS = 5
const DEPTHS = 6
/* lowland to mountain */
const LAND = [[255, 122, 36], [255, 99, 1], [222, 82, 0], [176, 62, 0], [122, 42, 0]]

/* Evenly spaced points in latitude rows: x, y, z, height (0 is sea). */
function sample(data, width, height, step) {
  const out = []
  for (let lat = -88; lat <= 88; lat += step) {
    const n = Math.max(6, Math.round((360 * Math.cos(lat * RAD)) / step))
    const row = Math.min(height - 1, Math.floor(((90 - lat) / 180) * height))
    for (let i = 0; i < n; i++) {
      const lon = -180 + (360 * i) / n
      const col = Math.min(width - 1, Math.floor(((lon + 180) / 360) * width))
      const v = data[(row * width + col) * 4]
      const la = lat * RAD
      const lo = lon * RAD
      out.push(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo), v < 48 ? 0 : (v - 47) / 208)
    }
  }
  return new Float32Array(out)
}

function useEarthPoints(step) {
  const [points, setPoints] = useState(null)
  useEffect(() => {
    let live = true
    const image = new Image()
    image.onload = () => {
      const c = document.createElement('canvas')
      c.width = image.width
      c.height = image.height
      const ctx = c.getContext?.('2d', { willReadFrequently: true })
      if (!ctx || !live) return
      ctx.drawImage(image, 0, 0)
      setPoints(sample(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height, step))
    }
    image.src = MAP
    return () => { live = false }
  }, [step])
  return points
}

export function EarthGlobe({ still = false, className = '' }) {
  const hostRef = useRef(null)
  const canvasRef = useRef(null)
  const [w, h] = useElementSize(hostRef)
  const points = useEarthPoints(w && w < 520 ? 1.7 : 1.15)
  const view = useRef({ spin: 0, vel: 0, x: 0, dragging: false })

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext?.('2d')
    if (!ctx || !w || !h) return undefined
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const cx = w / 2
    const cy = h / 2
    const R = (Math.min(w, h) / 2) * 0.92
    const step = w < 520 ? 1.7 : 1.15
    const cell = R * step * RAD
    const cp = Math.cos(TILT)
    const sp = Math.sin(TILT)
    const st = view.current

    const draw = () => {
      const yaw = START_LON * RAD + st.spin
      const cyw = Math.cos(yaw)
      const syw = Math.sin(yaw)
      ctx.clearRect(0, 0, w, h)

      // atmosphere, then a lit sphere
      const halo = ctx.createRadialGradient(cx, cy, R * 0.98, cx, cy, R * 1.085)
      halo.addColorStop(0, 'rgba(255,99,1,0.22)')
      halo.addColorStop(1, 'rgba(255,99,1,0)')
      ctx.fillStyle = halo
      ctx.fillRect(0, 0, w, h)
      const body = ctx.createRadialGradient(cx - R * 0.45, cy - R * 0.5, R * 0.1, cx, cy, R)
      body.addColorStop(0, '#fffefc')
      body.addColorStop(0.65, '#fff4ea')
      body.addColorStop(1, '#ffd9bd')
      ctx.fillStyle = body
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      ctx.fill()

      if (!points) return
      const sea = Array.from({ length: DEPTHS }, () => new Path2D())
      const land = Array.from({ length: HEIGHTS * DEPTHS }, () => new Path2D())
      for (let i = 0; i < points.length; i += 4) {
        const x = points[i] * cyw - points[i + 2] * syw
        const z1 = points[i] * syw + points[i + 2] * cyw
        const y = points[i + 1] * cp - z1 * sp
        const z = points[i + 1] * sp + z1 * cp
        if (z <= 0.02) continue
        const e = points[i + 3]
        const d = Math.min(DEPTHS - 1, Math.floor(z * DEPTHS))
        const lift = 1 + e * e * 0.045 // mountains stand a little proud
        const bw = cell * (e ? 0.82 : 0.42) * (0.3 + 0.7 * z)
        const bh = cell * (e ? 0.6 : 0.2)
        const path = e ? land[Math.min(HEIGHTS - 1, Math.floor(e * HEIGHTS)) * DEPTHS + d] : sea[d]
        path.rect(cx + x * R * lift - bw / 2, cy - y * R * lift - bh / 2, bw, bh)
      }
      for (let d = 0; d < DEPTHS; d++) {
        const edge = 1 - d / (DEPTHS - 1)
        ctx.fillStyle = `rgba(232,96,10,${(0.2 + 0.35 * edge).toFixed(2)})`
        ctx.fill(sea[d])
        for (let k = 0; k < HEIGHTS; k++) {
          const [r, g, b] = LAND[k]
          ctx.fillStyle = `rgba(${r},${g},${b},${(1 - 0.3 * edge).toFixed(2)})`
          ctx.fill(land[k * DEPTHS + d])
        }
      }
    }

    if (still) {
      draw()
      return undefined
    }
    let frame = 0
    let last = performance.now()
    let onScreen = true
    const loop = (now) => {
      const dt = Math.min(48, now - last)
      last = now
      if (!st.dragging) {
        st.spin += (SPIN + st.vel) * dt
        st.vel *= Math.pow(0.94, dt / 16)
      }
      if (onScreen) draw()
      frame = requestAnimationFrame(loop)
    }
    const io = typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting })
      : null
    io?.observe(canvas)
    frame = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(frame)
      io?.disconnect()
    }
  }, [w, h, points, still])

  const onDown = (e) => {
    if (still) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    Object.assign(view.current, { dragging: true, vel: 0, x: e.clientX })
  }
  const onMove = (e) => {
    const st = view.current
    if (!st.dragging) return
    const turn = -(e.clientX - st.x) / ((Math.min(w, h) / 2) || 1)
    st.spin += turn
    st.vel = turn / 16
    st.x = e.clientX
  }
  const onUp = () => { view.current.dragging = false }

  return (
    <div ref={hostRef} className={`relative aspect-square w-full ${className}`}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="A turning globe of the Earth"
        className={`absolute inset-0 h-full w-full ${still ? '' : 'cursor-grab active:cursor-grabbing'}`}
        style={{ touchAction: 'pan-y' }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      />
    </div>
  )
}
