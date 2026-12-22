/* Source of public/images/scenes/*.mp4 and *.webp: the looping 3D scenes on the
   home page ("one bundle") and the product, pricing and industry pages. Not part of the site build.
   To re-render, in a scratch folder:
     npm i three@0.170.0 three-gpu-pathtracer@0.0.23 three-mesh-bvh@0.7.8 mp4-muxer esbuild
     esbuild scene.js --bundle --outfile=out.js
   load out.js in Chrome on an https or localhost page and call
     film('kogo', { w: 840, h: 560, samples: 26, frames: 120, fps: 30, rate: 1500000 })
   It returns a poster (PNG data URL, first frame) and the film (base64 mp4).
   Leave `frames` out and pass `at` (0 to 1) for a single still. */
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { WebGLPathTracer, GradientEquirectTexture, DenoiseMaterial } from 'three-gpu-pathtracer'
import { Muxer, ArrayBufferTarget } from 'mp4-muxer'

/* Every scene is a function that fills a group and returns update(t), t from 0
   to 1, ending exactly where it began, so the film loops without a seam. */
const EMBER = new THREE.Color(0xff6301)
const TAU = Math.PI * 2
const sin = (t, k = 1, p = 0) => Math.sin(t * TAU * k + p)
const ease = (x) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c) }
const bump = (t, at, w) => { let d = Math.abs(((t - at) % 1 + 1) % 1); d = Math.min(d, 1 - d); return ease(1 - d / w) }
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const std = (color, metalness, roughness) => new THREE.MeshStandardMaterial({ color, metalness, roughness })
const lamp = (i = 0.82) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: EMBER, emissiveIntensity: i, roughness: 0.5 })
const M = { dark: std(0x2c2c31, 0.6, 0.36), black: std(0x18181b, 0.5, 0.42), silver: std(0x9a9794, 0.85, 0.4), paper: std(0xd8d0ca, 0, 0.75), shell: std(0xe6ddd6, 0.05, 0.32), ember: std(0xff6301, 0.1, 0.45), glass: new THREE.MeshPhysicalMaterial({ color: 0x08080a, metalness: 0.1, roughness: 0.08, clearcoat: 1 }), glow: lamp(), soft: lamp(0.5) }
const add = (g, q, x = 0, y = 0, z = 0) => { q.position.set(x, y, z); g.add(q); return q }
const box = (g, w, h, d, mat, x, y, z, r = 0.05) => add(g, new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, h / 2.01, w / 2.01, d / 2.01)), mat), x, y, z)
const cyl = (g, r, h, mat, x, y, z, r2 = r) => add(g, new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, 56), mat), x, y, z)
const ball = (g, r, mat, x, y, z) => add(g, new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), mat), x, y, z)
const ring = (g, R, r, mat, x, y, z, flat = true) => { const q = add(g, new THREE.Mesh(new THREE.TorusGeometry(R, r, 14, 80), mat), x, y, z); if (flat) q.rotation.x = Math.PI / 2; return q }
const pill = (g, r, l, mat, x, y, z) => add(g, new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 10, 24), mat), x, y, z)
const group = (g, x = 0, y = 0, z = 0) => add(g, new THREE.Group(), x, y, z)
const extrude = (g, shape, depth, mat, x, y, z, bevel = 0.03) => add(g, new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 24 }), mat), x, y, z)
// words are lit from within, so they read on any material
function word(g, text, w, h, ground, x, y, z, px = 120, ink = 0xf4ede8, level = 0.8) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round((512 * h) / w)
  const k = c.getContext('2d'); k.fillStyle = '#000'; k.fillRect(0, 0, c.width, c.height); k.fillStyle = '#fff'; k.font = `600 ${px}px Helvetica Neue, Arial`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(text, 256, c.height / 2 + px * 0.03)
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8
  const mat = ground.clone(); mat.emissive = new THREE.Color(ink); mat.emissiveMap = tex; mat.emissiveIntensity = level
  return add(g, new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat), x, y, z)
}
const shieldShape = (k = 1) => { const s = new THREE.Shape(); s.moveTo(0, 0.78 * k); s.quadraticCurveTo(0.3 * k, 0.6 * k, 0.6 * k, 0.58 * k); s.lineTo(0.6 * k, 0.02 * k); s.quadraticCurveTo(0.55 * k, -0.5 * k, 0, -0.78 * k); s.quadraticCurveTo(-0.55 * k, -0.5 * k, -0.6 * k, 0.02 * k); s.lineTo(-0.6 * k, 0.58 * k); s.quadraticCurveTo(-0.3 * k, 0.6 * k, 0, 0.78 * k); return s }
function tick(g, k, z) { const a = box(g, 0.13 * k, 0.36 * k, 0.05, M.glow, -0.17 * k, -0.07 * k, z, 0.02); a.rotation.z = Math.PI / 4; const b = box(g, 0.13 * k, 0.66 * k, 0.05, M.glow, 0.12 * k, 0.04 * k, z, 0.02); b.rotation.z = -Math.PI / 4.6 }

function sky(g, own) {
  const c = group(g, 0, 2.25, 0); for (const [x, y, z, r] of [[-1.15, -0.1, 0, 0.62], [-0.45, 0.3, -0.05, 0.86], [0.5, 0.2, 0, 0.74], [1.2, -0.12, 0, 0.56], [0.05, -0.12, 0.42, 0.6], [-0.65, -0.18, 0.4, 0.5], [0.75, -0.2, 0.36, 0.48]]) ball(c, r, M.shell, x, y, z)
  if (own) cyl(g, 2.02, 0.14, M.black, 0, 0.07, 0); else box(g, 5.4, 0.14, 3, M.black, 0, 0.07, 0, 0.05); const racks = (own ? [0] : [-1.75, 0, 1.75]).map((x) => { const m = lamp(0.5); for (let i = 0; i < 2; i++) { box(g, 1.25, 0.28, 1.25, i ? M.silver : M.dark, x, 0.3 + i * 0.36, 0, 0.05); box(g, 1.15, 0.05, 1.15, m, x, 0.47 + i * 0.36 - 0.36 * i * 0, 0, 0.01) } return m })
  const rise = racks.flatMap((_, k) => [0, 1, 2].map((i) => ({ x: (own ? 0 : -1.75 + k * 1.75), o: i / 3 + k * 0.13, q: ball(g, 0.055, M.glow, 0, 0, 0) })))
  const wall = own ? [1.95, 2.0].map((r, k) => ring(g, r, k ? 0.014 : 0.04, M.glow, 0, 0.16 + k * 0.1, 0)) : [], hoop = own ? group(g, 0, 2.2, 0) : null
  if (own) { const q = add(hoop, new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.035, 14, 120), M.ember)); q.rotation.x = Math.PI / 2 }
  return (t) => { c.position.y = 2.25 + 0.07 * sin(t); racks.forEach((m, i) => { m.emissiveIntensity = 0.45 + 0.45 * bump(t, i / 3, 0.25) }); rise.forEach((p) => { const f = (t + p.o) % 1; p.q.position.set(p.x * (1 - 0.45 * f), 0.9 + f * 1.05, 0.3); p.q.scale.setScalar(0.2 + Math.sin(f * Math.PI)) }); wall.forEach((q, i) => { q.position.y = 0.16 + (i ? 0.1 : 0) }); if (hoop) hoop.rotation.set(0.16 * sin(t), 0, 0.16 * sin(t, 1, Math.PI / 2)) }
}

const SCENES = {
  // loose sheets lift off the heap, one after another, and land in order
  data(g) {
    for (let i = 0; i < 14; i++) { const s = box(g, 0.85, 0.04, 1.1, [M.silver, M.paper, M.dark][i % 3], -2.3 + rnd() * 1.7, 0.05 + i * 0.05, -0.5 + rnd() * 2.7, 0.02); s.rotation.set((rnd() - 0.5) * 0.12, rnd() * 3, (rnd() - 0.5) * 0.12) }
    const layers = [], spots = []
    for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) {
      const x = 0.75 + k * 1.25, z = -0.75 + j * 1.45; spots.push([x, z])
      for (let i = 0; i < 7; i++) {
        const y = 0.12 + i * 0.25
        box(g, 1.05, 0.17, 1.22, i % 3 === 2 ? M.silver : M.dark, x, y, z, 0.03)
        if (i < 6) { const m = lamp(); box(g, 0.98, 0.06, 1.15, m, x, y + 0.125, z, 0.01); layers.push([m, i, spots.length - 1]) }
      }
      box(g, 0.5, 0.02, 0.05, M.glow, x - 0.1, 1.715, z + 0.3, 0.008); box(g, 0.7, 0.02, 0.05, M.silver, x, 1.715, z + 0.42, 0.008)
    }
    const fly = [0, 3, 1, 2].map((to, i) => ({ to, from: [-2.1 + i * 0.4, 0.55, 0.3 + (i % 2) * 1.2], turn: 0.6 + i * 0.5, q: box(g, 0.85, 0.04, 1.1, i % 2 ? M.paper : M.silver, 0, 0, 0, 0.02) }))
    return (t) => {
      fly.forEach((f, i) => {
        const p = ((t - i / 4 + 1) % 1) / 0.62, e = ease(p), [x, z] = spots[f.to]
        f.q.visible = p < 1
        f.q.position.set(f.from[0] + (x - f.from[0]) * e, f.from[1] + (1.62 - f.from[1]) * e + Math.sin(Math.min(1, p) * Math.PI) * 1.35, f.from[2] + (z - f.from[2]) * e)
        f.q.rotation.set(Math.sin(p * Math.PI) * 0.5, f.turn * (1 - e), Math.sin(p * Math.PI) * -0.35)
      })
      layers.forEach(([m, i, s]) => { const at = fly.findIndex((f) => f.to === s) / 4 + 0.62; m.emissiveIntensity = 0.5 + 0.5 * bump(t, at + (5 - i) * 0.035, 0.1) })
    }
  },
  // the core and its four parts, calls running between them
  kogo(g) {
    box(g, 6, 0.16, 6, M.black, 0, 0.08, 0, 0.08)
    const core = group(g, 0, 0, 0), base = lamp()
    box(g, 2.16, 0.05, 2.16, base, 0, 0.19, 0, 0.02); box(core, 1.96, 0.5, 1.96, M.dark, 0, 0.46, 0, 0.14); box(core, 1.6, 0.16, 1.6, M.silver, 0, 0.78, 0, 0.08)
    const k = word(core, 'KOGO OS', 1.42, 1.42, M.black, 0, 0.866, 0, 104); k.rotation.x = -Math.PI / 2
    const parts = [['LLMOps', 0, -2.12], ['Orchestration', 2.12, 0], ['Memory', 0, 2.12], ['Registry', -2.12, 0]].map(([n, x, z], i) => {
      const q = group(g, x, 0, z), m = lamp(0.3); box(q, 1.4, 0.04, 1.4, m, 0, 0.19, 0, 0.02); box(q, 1.28, 0.36, 1.28, M.dark, 0, 0.4, 0, 0.1)
      const w = word(q, n, 1.14, 1.14, M.dark, 0, 0.583, 0, n.length > 8 ? 74 : 108); w.rotation.x = -Math.PI / 2
      return { q, m, i, x: Math.sign(x), z: Math.sign(z) }
    })
    const corners = []
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const m = lamp(0.35); box(g, 0.95, 0.2, 0.95, M.silver, x * 2.2, 0.26, z * 2.2, 0.07); box(g, 0.3, 0.03, 0.3, m, x * 2.2, 0.37, z * 2.2, 0.01); corners.push(m); box(g, 0.06, 0.03, 0.55, M.soft, x * 2.2, 0.17, z * 1.2, 0.01); box(g, 0.55, 0.03, 0.06, M.soft, x * 1.2, 0.17, z * 2.2, 0.01) }
    const hot = new THREE.MeshStandardMaterial({ color: 0, emissive: 0xffb27a, emissiveIntensity: 1.5 })
    const runs = []
    parts.forEach((p) => { box(g, p.x ? 0.5 : 0.07, 0.03, p.x ? 0.07 : 0.5, M.soft, p.x * 1.26, 0.17, p.z * 1.26, 0.01); runs.push({ p, q: box(g, p.x ? 0.2 : 0.1, 0.05, p.x ? 0.1 : 0.2, hot, 0, 0.19, 0, 0.02) }) })
    const rim = []
    for (let i = 0; i < 4; i++) rim.push(box(g, 0.14, 0.05, 0.14, hot, 0, 0.19, 0, 0.03))
    return (t) => {
      core.position.y = 0.05 + 0.05 * sin(t); base.emissiveIntensity = 0.75 + 0.2 * sin(t, 2)
      parts.forEach((p) => { const b = bump(t, p.i / 4 + 0.16, 0.16); p.m.emissiveIntensity = 0.28 + 0.62 * b; p.q.position.y = 0.14 * b })
      runs.forEach(({ p, q }) => { const f = ((t - p.i / 4 + 1) % 1) / 0.16; q.visible = f < 1; const d = 1.02 + f * 0.46; q.position.x = p.x * d; q.position.z = p.z * d })
      rim.forEach((q, i) => { // a light walks round the four parts
        const s = ((t + i / 4) % 1) * 4, side = Math.floor(s), f = (s - side) * 2 - 1, e = f * 2.2
        const [x, z] = [[e, -2.2], [2.2, e], [-e, 2.2], [-2.2, -e]][side]; q.position.x = x; q.position.z = z; q.visible = Math.abs(e) > 0.75 && Math.abs(e) < 1.7
      })
      corners.forEach((m, i) => { m.emissiveIntensity = 0.3 + 0.6 * bump(t, i / 4, 0.12) })
    }
  },
  // nine systems on one board, the work passing from key to key
  apps(g) {
    box(g, 5.3, 0.3, 5.3, M.black, 0, 0.12, 0, 0.12); box(g, 4.9, 0.04, 4.9, M.soft, 0, 0.27, 0, 0.02)
    const order = [0, 4, 5, 1, 3, 7, 8, 2, 6]
    const keys = ['ERP', 'HRMS', 'CRM', 'Accounting', 'Legal', 'SCM', 'CLM', 'Marketing', 'Helpdesk'].map((n, i) => {
      const q = group(g, ((i % 3) - 1) * 1.62, 0, (Math.floor(i / 3) - 1) * 1.62), m = M.dark.clone()
      box(q, 1.46, 0.5, 1.46, m, 0, 0.55, 0, 0.12); const w = word(q, n, 1.2, 1.2, M.dark, 0, 0.803, 0, n.length > 5 ? 84 : 132); w.rotation.x = -Math.PI / 2
      return { q, m, w, at: order.indexOf(i) / 9 }
    })
    const cool = M.dark.color
    return (t) => keys.forEach((k) => { const b = bump(t, k.at, 0.17); k.q.position.y = 0.2 * b - 0.05 * bump(t, k.at - 0.13, 0.05); for (const m of [k.m, k.w.material]) { m.color.copy(cool).lerp(EMBER, b); m.metalness = 0.6 - 0.5 * b } })
  },
  // four agents at work: one reads, one talks, one watches, one checks
  agents(g) {
    const make = (x, z, name, vision) => {
      cyl(g, 0.82, 0.2, M.black, x, 0.1, z); ring(g, 0.8, 0.022, M.glow, x, 0.2, z)
      const q = group(g, x, 0.2, z)
      const prof = [[0, 0], [0.22, 0.02], [0.36, 0.16], [0.42, 0.42], [0.38, 0.68], [0.24, 0.84], [0, 0.88]].map(([a, b]) => new THREE.Vector2(a, b))
      add(q, new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(28), 48), M.shell), 0, 0.12, 0)
      const chest = ring(q, 0.075, 0.016, M.glow, 0, 0.68, 0.385, false); chest.rotation.x = -0.12
      const head = group(q, 0, 1.36, 0); box(head, 0.98, 0.76, 0.76, M.shell, 0, 0, 0, 0.3); box(head, 0.8, 0.54, 0.2, M.glass, 0, -0.01, 0.31, 0.1)
      for (const s of [-1, 1]) { const e = cyl(head, 0.13, 0.1, M.dark, s * 0.51, 0, 0); e.rotation.z = Math.PI / 2 }
      const eyes = vision ? [] : [-1, 1].map((s) => pill(head, 0.055, 0.09, M.glow, s * 0.17, 0.02, 0.405))
      const arms = [-1, 1].map((s) => { const a = pill(q, 0.085, 0.34, M.shell, s * 0.5, 0.62, 0.08); a.rotation.z = s * 0.35; return a })
      return { q, head, eyes, arms }
    }
    const A = [make(-2.55, 0.35), make(-0.85, -0.25), make(0.85, -0.25, '', true), make(2.55, 0.35)]
    // document
    const sheet = group(A[0].q, 0.02, 0.62, 0.62); sheet.rotation.x = -0.25; box(sheet, 0.66, 0.84, 0.035, M.paper, 0, 0, 0, 0.02)
    const lines = [0, 1, 2, 3, 4].map((i) => { const m = std(0x3a3632, 0, 0.7); m.emissive = EMBER.clone(); m.emissiveIntensity = 0; box(sheet, i === 0 ? 0.28 : i === 4 ? 0.36 : 0.48, 0.05, 0.012, m, i === 0 ? -0.1 : i === 4 ? -0.06 : 0, 0.28 - i * 0.14, 0.024, 0.005); return m })
    const scan = box(sheet, 0.74, 0.025, 0.05, M.glow, 0, 0, 0.04, 0.01)
    // voice
    ring(A[1].head, 0.54, 0.04, M.dark, 0, 0.02, 0, false); const boom = pill(A[1].head, 0.02, 0.26, M.dark, -0.42, -0.22, 0.28); boom.rotation.set(1.1, 0, 0.5); ball(A[1].head, 0.05, M.glow, -0.3, -0.3, 0.44)
    const bars = [0, 1, 2, 3, 4, 5, 6].map((i) => box(A[1].q, 0.06, 1, 0.06, M.glow, (i - 3) * 0.115, 0.62, 0.6, 0.028))
    // vision: one lens in place of two eyes
    const lens = group(A[2].head, 0, -0.01, 0.4); const iris = ring(lens, 0.15, 0.024, M.glow, 0, 0, 0.02, false); ring(lens, 0.22, 0.02, M.silver, 0, 0, 0.01, false); ball(lens, 0.05, M.glow, 0, 0, 0.01)
    const frame = group(A[2].q, 0, 0.62, 0.66); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { box(frame, 0.17, 0.028, 0.028, M.glow, x * 0.29, y * 0.24, 0, 0.01); box(frame, 0.028, 0.17, 0.028, M.glow, x * 0.362, y * 0.17, 0, 0.01) }
    const cube = box(frame, 0.24, 0.24, 0.24, M.silver, 0, 0, -0.04, 0.04)
    // governance
    const sh = group(A[3].q, 0, 0.66, 0.6); extrude(sh, shieldShape(0.62), 0.07, M.silver, 0, 0, -0.035, 0.025); const mark = group(sh, 0, 0.02, 0.0); tick(mark, 0.62, 0.075)
    return (t) => {
      A.forEach((a, i) => { a.q.position.y = 0.24 + 0.05 * sin(t, 1, i * 1.5); a.head.rotation.y = 0.16 * sin(t, 1, i * 2.1); a.head.rotation.z = 0.05 * sin(t, 1, i); const blink = 1 - 0.9 * bump(t, 0.13 + i * 0.21, 0.025); a.eyes.forEach((e) => { e.scale.y = blink }); a.arms.forEach((m, s) => { m.rotation.x = -0.75 + 0.12 * sin(t, 1, i + s * 2) }) })
      A[0].head.rotation.x = 0.22 + 0.05 * sin(t, 2)
      const f = 0.5 - 0.5 * Math.cos(t * TAU); scan.position.y = 0.36 - f * 0.72; lines.forEach((m, i) => { m.emissiveIntensity = 0.8 * ease((f - 0.1 - i * 0.18) * 8) })
      bars.forEach((b, i) => { b.scale.y = 0.1 + 0.42 * Math.abs(Math.sin(i * 1.3 + 0.5) * (0.55 + 0.45 * sin(t, 3 + (i % 3), i))) })
      frame.position.x = 0.1 * sin(t); frame.position.y = 0.62 + 0.06 * sin(t, 2); cube.rotation.set(0.5, t * Math.PI / 2 * 2, 0); A[2].head.rotation.y = 0.2 * sin(t); iris.scale.setScalar(1 + 0.14 * sin(t, 2))
      sh.rotation.y = 0.28 * sin(t); mark.scale.setScalar(1 + 0.14 * bump(t, 0.5, 0.14))
    }
  },
  // the message goes out, and the results rise
  marketing(g) {
    const h = group(g, -2.15, 1.25, 0.2); h.rotation.set(0, 0.32, 0.2)
    const cone = add(h, new THREE.Mesh(new THREE.LatheGeometry([[0.2, 0], [0.24, 0.1], [0.42, 0.8], [0.95, 1.5], [1.0, 1.52], [0.98, 1.44], [0.36, 0.76], [0.16, 0.1]].map(([a, b]) => new THREE.Vector2(a, b)), 64), M.shell.clone())); cone.material.side = THREE.DoubleSide; cone.rotation.z = -Math.PI / 2
    const back = cyl(h, 0.3, 0.6, M.ember, -0.25, 0, 0); back.rotation.z = Math.PI / 2; const rim = ring(h, 0.98, 0.05, M.ember, 1.5, 0, 0, false); rim.rotation.y = Math.PI / 2; const grip = box(h, 0.2, 0.8, 0.26, M.dark, -0.1, -0.55, 0, 0.09); grip.rotation.z = 0.15
    const waves = [0, 1, 2].map(() => { const q = ring(h, 1, 0.02, lamp(), 0, 0, 0, false); q.rotation.y = Math.PI / 2; return q })
    const bars = [0, 1, 2, 3, 4].map((i) => box(g, 0.42, 1, 0.42, i === 4 ? M.ember : i % 2 ? M.silver : M.dark, 0.75 + i * 0.6, 0, -0.55, 0.06))
    return (t) => { h.position.y = 1.35 + 0.05 * sin(t); waves.forEach((q, i) => { const f = (t * 1 + i / 3) % 1; q.position.x = 1.6 + f * 1.15; q.scale.setScalar(0.8 + f * 0.45); q.material.emissiveIntensity = 0.95 * Math.sin(f * Math.PI) }); bars.forEach((b, i) => { const y = 0.6 + i * 0.44 + 0.18 * sin(t, 1, -i * 0.8); b.scale.y = y; b.position.y = y / 2 }) }
  },
  // a rail of garments, the chosen one stepping forward
  fashion(g) {
    for (const x of [-2.5, 2.5]) { cyl(g, 0.05, 3, M.silver, x, 1.5, 0); box(g, 0.14, 0.08, 1.5, M.dark, x, 0.05, 0, 0.04) }
    const rail = cyl(g, 0.045, 5.1, M.silver, 0, 3, 0); rail.rotation.z = Math.PI / 2
    const s = new THREE.Shape(); [[-0.2, 0], [-0.62, -0.16], [-0.98, -0.72], [-0.7, -0.88], [-0.52, -0.62], [-0.54, -1.75], [0.54, -1.75], [0.52, -0.62], [0.7, -0.88], [0.98, -0.72], [0.62, -0.16], [0.2, 0]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.quadraticCurveTo(0, -0.24, -0.2, 0)
    const list = [-1.9, -1.2, -0.5, 0.5, 1.2, 1.9].map((x, i) => { const q = group(g, x, 2.96, 0); const c = [M.dark, M.silver, M.paper, M.ember, M.dark, M.paper][i].clone(); c.roughness = 0.8; c.metalness = 0; extrude(q, s, 0.1, c, 0, -0.34, -0.05, 0.04); const hook = ring(q, 0.09, 0.016, M.silver, 0, -0.06, 0, false); hook.scale.y = 1.3; pill(q, 0.015, 0.2, M.silver, 0, -0.24, 0); q.rotation.y = 1.05; return q })
    return (t) => { const f = 0.5 - 0.5 * Math.cos(t * TAU); list.forEach((q, i) => { q.rotation.z = 0.035 * sin(t, 1, i * 0.8); q.rotation.y = 1.05 + 0.06 * sin(t, 1, i) }); const c = list[3]; c.rotation.y = 1.05 - 0.95 * ease(f); c.position.z = 0.95 * ease(f); list.forEach((q, i) => { if (i !== 3) q.position.x = [-1.9, -1.2, -0.5, 0, 1.2, 1.9][i] + (i < 3 ? -0.18 : 0.18) * ease(f) }) }
  },
  // parts go through the station and come out finished
  industrial(g) {
    box(g, 6.6, 0.3, 1.5, M.black, 0, 0.55, 0, 0.1); box(g, 6.6, 0.05, 0.05, M.glow, 0, 0.6, 0.77, 0.01); for (const x of [-2.6, 0, 2.6]) for (const z of [-0.5, 0.5]) box(g, 0.16, 0.5, 0.16, M.dark, x, 0.22, z, 0.03)
    const parts = [0, 1, 2, 3, 4].map(() => { const m = M.silver.clone(); return { m, a: box(g, 0.72, 0.42, 0.72, m, 0, 0.93, 0, 0.07), b: cyl(g, 0.2, 0.2, M.dark, 0, 1.2, 0) } })
    box(g, 1.2, 2.5, 0.4, M.dark, 0, 1.25, -1.05, 0.08); box(g, 1.3, 0.55, 1.75, M.dark, 0, 2.6, -0.35, 0.1); box(g, 1.1, 0.06, 0.04, M.glow, 0, 2.42, 0.54, 0.02)
    const press = group(g, 0, 0, 0); cyl(press, 0.12, 0.9, M.silver, 0, 0.45, 0); box(press, 0.6, 0.14, 0.6, M.ember, 0, 0, 0, 0.04)
    const gear = (x, y, z, r, n, mat) => { const q = group(g, x, y, z); cyl(q, r, 0.16, mat, 0, 0, 0).rotation.x = Math.PI / 2; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = box(q, 0.14, 0.18, 0.16, mat, Math.cos(a) * r, Math.sin(a) * r, 0, 0.02); b.rotation.z = a - Math.PI / 2 } cyl(q, r * 0.35, 0.2, M.glow, 0, 0, 0).rotation.x = Math.PI / 2; return q }
    const g1 = gear(-0.24, 2.72, 0.66, 0.36, 12, M.silver), g2 = gear(0.42, 2.72, 0.66, 0.22, 8, M.ember)
    return (t) => { parts.forEach((p, i) => { const x = -3 + ((i + t) % 5) * 1.5 - 0.75; const mv = x; for (const q of [p.a, p.b]) { q.position.x = mv; q.visible = Math.abs(mv) < 3.02 } p.m.color.copy(M.silver.color).lerp(EMBER, ease((mv + 0.1) * 3)); p.m.metalness = 0.85 - 0.75 * ease((mv + 0.1) * 3) }); press.position.y = 1.86 - 0.44 * bump(t, 0.5, 0.2); g1.rotation.z = t * TAU / 3; g2.rotation.z = -t * TAU / 2 }
  },
  // the frame goes up floor by floor under the crane
  construction(g) {
    box(g, 5.4, 0.12, 4.4, M.black, 0, 0.06, 0, 0.05)
    const lit = []
    for (let f = 0; f < 4; f++) { box(g, 2.1, 0.1, 2.1, f === 3 ? M.silver : M.dark, 0.9, 0.2 + f * 0.72, 0.4, 0.02); if (f < 3) for (const x of [-0.9, 0, 0.9]) for (const z of [-0.9, 0.9]) box(g, 0.1, 0.66, 0.1, M.silver, 0.9 + x, 0.55 + f * 0.72, 0.4 + z, 0.02); if (f < 3) for (let k = 0; k < 2; k++) { const m = lamp(0.3); box(g, 0.76, 0.46, 0.04, m, 0.9 + (k - 0.5) * 0.9, 0.55 + f * 0.72, 1.3, 0.02); const m2 = lamp(0.3); box(g, 0.04, 0.46, 0.76, m2, 1.8, 0.55 + f * 0.72, 0.4 + (k - 0.5) * 0.9, 0.02); lit.push([m, f + k * 0.4], [m2, f + k * 0.4 + 0.2]) } }
    const mast = group(g, -1.5, 0.12, -0.7); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(mast, 0.06, 4.1, 0.06, M.ember, x * 0.16, 2.05, z * 0.16, 0.01); for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { box(mast, 0.34, 0.035, 0.035, M.ember, 0, 0.3 + i * 0.33, s * 0.16, 0.01); box(mast, 0.035, 0.035, 0.34, M.ember, s * 0.16, 0.3 + i * 0.33, 0, 0.01) }
    const jib = group(mast, 0, 4.15, 0); box(jib, 0.42, 0.3, 0.42, M.shell, 0, 0.12, 0, 0.05); box(jib, 4.2, 0.07, 0.07, M.ember, 1.3, 0.16, 0.1, 0.01); box(jib, 4.2, 0.07, 0.07, M.ember, 1.3, 0.16, -0.1, 0.01); box(jib, 4.0, 0.05, 0.05, M.ember, 1.3, 0.42, 0, 0.01); for (let i = 0; i < 13; i++) { const q = box(jib, 0.03, 0.32, 0.03, M.ember, -0.6 + i * 0.32, 0.29, 0, 0.01); q.rotation.z = i % 2 ? 0.6 : -0.6 } box(jib, 0.5, 0.42, 0.4, M.dark, -0.95, 0.0, 0, 0.04)
    const rope = box(jib, 0.018, 1, 0.018, M.silver, 2.55, 0, 0, 0.005), load = group(jib, 2.55, 0, 0); box(load, 0.95, 0.09, 0.4, M.silver, 0, 0, 0, 0.02); box(load, 0.95, 0.09, 0.4, M.ember, 0, 0.11, 0, 0.02)
    return (t) => { jib.rotation.y = -0.38 + 0.26 * sin(t); const d = 0.85 + 0.3 * sin(t, 1, 1.4); rope.scale.y = d; rope.position.y = 0.12 - d / 2; load.position.y = 0.1 - d; load.rotation.y = 0.2 * sin(t, 1, 0.6); lit.forEach(([m, f]) => { m.emissiveIntensity = 0.12 + 0.6 * bump(t, 0.25 + f * 0.13, 0.42) }) }
  },
  // attempts come in from every side and stop at the shield
  secure(g) {
    cyl(g, 1.9, 0.2, M.black, 0, 0.1, 0); ring(g, 1.88, 0.03, M.glow, 0, 0.2, 0)
    const rack = group(g, -0.25, 0.2, -0.25); for (let i = 0; i < 5; i++) { box(rack, 1.25, 0.38, 1.25, i % 2 ? M.dark : M.black, 0, 0.24 + i * 0.43, 0, 0.05); for (let k = 0; k < 3; k++) box(rack, 0.09, 0.05, 0.02, M.glow, -0.4 + k * 0.17, 0.24 + i * 0.43, 0.63, 0.008); box(rack, 0.02, 0.05, 0.6, M.soft, 0.63, 0.24 + i * 0.43, 0.1, 0.008) }
    const sh = group(g, 0.95, 1.35, 0.95); sh.rotation.y = Math.PI / 4; extrude(sh, shieldShape(1.45), 0.16, M.silver, 0, 0, -0.08, 0.05); extrude(sh, shieldShape(1.15), 0.05, M.ember, 0, 0, 0.1, 0.02); const mk = group(sh, 0, 0.05, 0); const old = M.glow; M.glow = M.shell; tick(mk, 1.25, 0.2); M.glow = old
    const orbit = [1.95, 2.25].map((r, i) => { const q = group(g, 0, 1.35, 0); for (let k = 0; k < 3; k++) { const a = add(q, new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 10, 60, 1.2), M.glow)); a.rotation.set(Math.PI / 2, 0, (k * TAU) / 3 + i) } return q })
    const hits = [0, 1, 2, 3, 4].map((i) => ({ a: -0.9 + i * 0.62, y: 0.7 + ((i * 7) % 5) * 0.32, m: lamp(0), q: null })); hits.forEach((h) => { h.q = ball(g, 0.07, h.m, 0, 0, 0) })
    return (t) => { sh.position.y = 1.38 + 0.05 * sin(t); sh.rotation.y = Math.PI / 4 + 0.1 * sin(t); orbit[0].rotation.y = (t * TAU) / 3; orbit[1].rotation.y = (-t * TAU) / 3; orbit.forEach((q, i) => { q.rotation.x = 0.12 * (i ? -1 : 1) }); hits.forEach((h, i) => { const f = (t + i / 5) % 1, r = f < 0.55 ? 4.6 - (f / 0.55) * 2.4 : 2.2 + (f - 0.55) * 1.6; h.q.position.set(Math.sin(h.a + 0.78) * r, h.y + (f > 0.55 ? (f - 0.55) * 1.3 : 0), Math.cos(h.a + 0.78) * r); h.m.emissiveIntensity = f < 0.55 ? 0.95 * ease(f * 5) : 1.1 * (1 - ease((f - 0.55) / 0.4)); h.q.scale.setScalar(f < 0.55 ? 1 : 1 - 0.8 * (f - 0.55) / 0.45) }) }
  },
  // the site below, its live twin above, readings rising between them
  twin(g) {
    const plan = [[-1.3, -1.1, 0.9, 0.7, 0.7], [0.1, -1.3, 0.7, 1.15, 0.6], [1.35, -1.0, 0.7, 0.5, 0.9], [-1.2, 0.5, 1.1, 0.45, 0.9], [0.35, 0.45, 0.9, 0.8, 0.9], [1.5, 0.9, 0.5, 1.3, 0.5]]
    box(g, 4.6, 0.12, 4.2, M.black, 0, 0.06, 0, 0.05); plan.forEach(([x, z, w, h, d], i) => box(g, w, h, d, i % 3 === 1 ? M.silver : M.dark, x, 0.12 + h / 2, z, 0.04)); box(g, 4.4, 0.02, 0.24, M.silver, 0, 0.13, -0.3, 0.01); box(g, 0.24, 0.02, 1.9, M.silver, -0.35, 0.13, 0.9, 0.01)
    const top = group(g, 0, 2.45, 0), line = lamp(0.75), T = 0.028, wire = (w, h, d, x, y, z, m) => { for (const a of [-1, 1]) for (const b of [-1, 1]) { box(top, w, T, T, m, x, y + (a * h) / 2, z + (b * d) / 2, 0.01); box(top, T, h, T, m, x + (a * w) / 2, y, z + (b * d) / 2, 0.01); box(top, T, T, d, m, x + (a * w) / 2, y + (b * h) / 2, z, 0.01) } }
    for (const s of [-1, 1]) { box(top, 4.6, 0.035, 0.035, line, 0, 0, s * 2.1, 0.01); box(top, 0.035, 0.035, 4.2, line, s * 2.3, 0, 0, 0.01) }
    const ms = plan.map(([x, z, w, h, d]) => { const m = lamp(0.7); wire(w, h, d, x, h / 2 + 0.03, z, m); return m })
    const rise = plan.flatMap(([x, z, , h], i) => [0, 0.5].map((o) => ({ x, z, h, o: o + i * 0.13, q: ball(g, 0.05, M.glow, x, 0, z) })))
    return (t) => { top.position.y = 2.45 + 0.05 * sin(t); rise.forEach((r) => { const f = (t + r.o) % 1; r.q.position.y = 0.14 + r.h + f * (2.35 - r.h); r.q.scale.setScalar(0.3 + 0.9 * Math.sin(f * Math.PI)) }); ms.forEach((m, i) => { m.emissiveIntensity = 0.5 + 0.45 * bump(t, i / 6, 0.2) }) }
  },
  // BFSI: the vault, its wheel turning, coins stacking beside it
  bfsi(g) {
    box(g, 2.9, 2.9, 2, M.dark, -0.7, 1.5, -0.4, 0.14); box(g, 2.5, 2.5, 0.1, M.black, -0.7, 1.5, 0.62, 0.08)
    const door = group(g, -0.7, 1.5, 0.72); cyl(door, 1.08, 0.24, M.silver, 0, 0, 0).rotation.x = Math.PI / 2; ring(door, 1.1, 0.03, M.glow, 0, 0, 0.02, false); cyl(door, 0.78, 0.1, M.dark, 0, 0, 0.15).rotation.x = Math.PI / 2
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; cyl(door, 0.055, 0.06, M.black, Math.cos(a) * 0.93, Math.sin(a) * 0.93, 0.14).rotation.x = Math.PI / 2 }
    const wheel = group(door, 0, 0, 0.34); ring(wheel, 0.46, 0.045, M.ember, 0, 0, 0, false); cyl(wheel, 0.13, 0.16, M.ember, 0, 0, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) { const s = box(wheel, 0.9, 0.055, 0.055, M.ember, 0, 0, 0, 0.02); s.rotation.z = (i * Math.PI) / 3 }
    const stacks = [[1.5, 0.75, 9], [2.25, 0.35, 6], [1.75, 1.6, 4]]; stacks.forEach(([x, z, n], k) => { for (let i = 0; i < n; i++) cyl(g, 0.36, 0.1, (i + k) % 4 === 2 ? M.ember : M.silver, x + (rnd() - 0.5) * 0.05, 0.06 + i * 0.125, z + (rnd() - 0.5) * 0.05) })
    const drop = stacks.map(([x, z, n]) => ({ y: 0.06 + n * 0.125, q: cyl(g, 0.36, 0.1, M.ember, x, 0, z) }))
    return (t) => { wheel.rotation.z = (-t * TAU) / 3 * 2; drop.forEach((d, i) => { const f = ((t - i / 3 + 1) % 1) / 0.5; d.q.visible = f < 1; d.q.position.y = d.y + 1.5 * (1 - ease(f * 1.6)); d.q.scale.setScalar(Math.max(0.01, ease(f * 6))) }) }
  },
  // Healthcare: a steady heartbeat, and the trace it leaves
  healthcare(g) {
    cyl(g, 1.35, 0.22, M.black, 0, 0.11, -0.5); ring(g, 1.33, 0.026, M.glow, 0, 0.22, -0.5)
    const s = new THREE.Shape(); s.moveTo(0, -1); s.bezierCurveTo(-0.5, -0.55, -1.12, -0.12, -1.12, 0.42); s.bezierCurveTo(-1.12, 0.86, -0.8, 1.04, -0.55, 1.04); s.bezierCurveTo(-0.28, 1.04, -0.08, 0.86, 0, 0.64); s.bezierCurveTo(0.08, 0.86, 0.28, 1.04, 0.55, 1.04); s.bezierCurveTo(0.8, 1.04, 1.12, 0.86, 1.12, 0.42); s.bezierCurveTo(1.12, -0.12, 0.5, -0.55, 0, -1)
    const heart = group(g, 0, 2.2, -0.5), skin = M.ember.clone(); skin.emissive = EMBER.clone(); extrude(heart, s, 0.34, skin, 0, 0, -0.17, 0.16)
    const N = 61, wave = (u) => { const b = (c, w, h) => h * Math.exp(-((u - c) ** 2) / (2 * w * w)); return b(0.36, 0.022, 0.12) - b(0.46, 0.01, 0.16) + b(0.5, 0.013, 1.0) - b(0.54, 0.011, 0.3) + b(0.68, 0.03, 0.2) }
    const plate = box(g, 6.2, 1.5, 0.08, M.black, 0, 0.92, 1.02, 0.06); plate.rotation.x = -0.18
    const face = group(plate, 0, -0.2, 0.06), at = (i) => [(i / (N - 1) - 0.5) * 5.6, wave(((i / (N - 1)) * 2) % 1) * 0.72], seg = []
    for (let i = 0; i < N - 1; i++) { const [x0, y0] = at(i), [x1, y1] = at(i + 1), m = lamp(0.4), q = box(face, Math.hypot(x1 - x0, y1 - y0) + 0.03, 0.04, 0.03, m, (x0 + x1) / 2, (y0 + y1) / 2, 0, 0.012); q.rotation.z = Math.atan2(y1 - y0, x1 - x0); seg.push([m, i / (N - 1)]) }
    const pen = ball(face, 0.065, M.glow, 0, 0, 0.03)
    return (t) => { const beat = Math.max(bump(t, 0.25, 0.1), bump(t, 0.75, 0.1)); heart.scale.setScalar(1 + 0.09 * beat); heart.rotation.y = 0.22 * sin(t); skin.emissiveIntensity = 0.05 + 0.4 * beat; seg.forEach(([m, u]) => { const old = (t - u + 1) % 1; m.emissiveIntensity = 0.16 + 0.84 * (1 - ease(old / 0.75)) }); const i = Math.min(N - 1, t * (N - 1)), a = at(Math.floor(i)), b = at(Math.min(N - 1, Math.floor(i) + 1)), f = i % 1; pen.position.x = a[0] + (b[0] - a[0]) * f; pen.position.y = a[1] + (b[1] - a[1]) * f }
  },
  // Defence: one picture of the area, swept without a pause
  defence(g) {
    cyl(g, 2.75, 0.3, M.black, 0, 0.15, 0); for (const r of [2.72, 1.9, 1.05]) ring(g, r, r > 2.5 ? 0.035 : 0.014, r > 2.5 ? M.glow : M.soft, 0, 0.31, 0)
    for (const a of [0, Math.PI / 2]) { const l = box(g, 5.3, 0.012, 0.018, M.soft, 0, 0.306, 0, 0.004); l.rotation.y = a }
    cyl(g, 0.42, 0.3, M.dark, 0, 0.45, 0); cyl(g, 0.13, 1.1, M.silver, 0, 1.1, 0)
    const head = group(g, 0, 1.75, 0), dish = group(head, 0, 0, 0.1); dish.rotation.x = -0.35
    const bowl = add(dish, new THREE.Mesh(new THREE.LatheGeometry(Array.from({ length: 14 }, (_, i) => { const r = (i / 13) * 1.15; return new THREE.Vector2(r, r * r * 0.42) }), 64), M.shell.clone())); bowl.material.side = THREE.DoubleSide; bowl.rotation.x = Math.PI / 2; ring(dish, 1.15, 0.035, M.ember, 0, 0, 0.555, false)
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + Math.PI / 2, q = pill(dish, 0.018, 0.95, M.silver, Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.66); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-Math.cos(a) * 0.8, -Math.sin(a) * 0.8, 0.55).normalize()) } ball(dish, 0.1, M.glow, 0, 0, 0.95); box(head, 0.4, 0.4, 0.34, M.dark, 0, 0, -0.12, 0.08)
    const beam = Array.from({ length: 16 }, (_, i) => { const q = group(g, 0, 0.315, 0), m = lamp(0.75 * (1 - i / 16) ** 2); box(q, 0.02 + 0.12, 0.01, 2.6, m, 0, 0, 1.35, 0.004); return { q, i } })
    const spots = [[0.7, 2.2], [2.0, 1.5], [3.1, 2.3], [4.3, 1.35], [5.4, 2.1]].map(([a, r]) => { const m = lamp(0.1), q = group(g, Math.sin(a) * r, 0.32, Math.cos(a) * r); box(q, 0.22, 0.2, 0.22, m, 0, 0.12, 0, 0.05); return { a, m, q } })
    return (t) => { head.rotation.y = t * TAU; beam.forEach(({ q, i }) => { q.rotation.y = t * TAU - i * 0.05 }); spots.forEach((s) => { const past = (((t * TAU - s.a) / TAU) % 1 + 1) % 1, k = 1 - ease(past / 0.7); s.m.emissiveIntensity = 0.12 + 0.95 * k; s.q.position.y = 0.32 + 0.1 * k }) }
  },
  // Government: the institution, lit from inside, its records coming in
  government(g) {
    for (let i = 0; i < 4; i++) box(g, 5.6 - i * 0.36, 0.16, 3.8 - i * 0.36, i === 3 ? M.silver : M.dark, 0, 0.08 + i * 0.16, 0, 0.02)
    box(g, 3.7, 1.75, 1.9, M.black, 0, 1.52, -0.25, 0.04); const doors = [-1.15, 0, 1.15].map((x) => { const m = lamp(0.5); box(g, 0.55, x ? 1.0 : 1.35, 0.05, m, x, x ? 1.5 : 1.33, 0.72, 0.02); return m })
    for (let i = 0; i < 6; i++) { const x = -1.95 + i * 0.78; cyl(g, 0.17, 1.62, M.shell, x, 1.51, 1.18, 0.145); box(g, 0.44, 0.09, 0.44, M.silver, x, 0.7, 1.18, 0.02); box(g, 0.44, 0.09, 0.44, M.silver, x, 2.35, 1.18, 0.02) }
    box(g, 4.6, 0.28, 3.05, M.silver, 0, 2.53, 0.05, 0.03); box(g, 4.3, 0.03, 0.03, M.glow, 0, 2.52, 1.59, 0.008)
    const roof = new THREE.Shape(); roof.moveTo(-2.4, 0); roof.lineTo(2.4, 0); roof.lineTo(0, 0.95); roof.lineTo(-2.4, 0); extrude(g, roof, 2.9, M.dark, 0, 2.7, -1.4, 0.03); const seal = cyl(g, 0.24, 0.06, M.ember, 0, 3.02, 1.56); seal.rotation.x = Math.PI / 2
    const files = [0, 1, 2, 3].map((i) => box(g, 0.42, 0.035, 0.56, i % 2 ? M.paper : M.ember, 0, 0, 0, 0.012))
    return (t) => { files.forEach((q, i) => { const f = (t + i / 4) % 1; q.position.set((i % 2 ? 1 : -1) * 1.0 * (1 - ease(f * 1.15)) , 0.42 + 0.72 * ease(f * 1.4) + 0.35 * Math.sin(f * Math.PI), 3.3 - 2.55 * f); q.rotation.set(0.15 * Math.sin(f * TAU), 0.5 * (1 - f) * (i % 2 ? 1 : -1), 0); q.scale.setScalar(Math.max(0.01, Math.min(1, f * 7, (1 - f) * 7))) }); doors.forEach((m, i) => { m.emissiveIntensity = 0.5 + (i === 1 ? 0.35 * sin(t, 4) * 0.5 + 0.15 : 0.08 * sin(t, 1, i)) }) }
  },
  // FMCG: the shelf that refills itself before it is empty
  fmcg(g) {
    for (const x of [-2.25, 2.25]) box(g, 0.1, 3.5, 1.25, M.dark, x, 1.75, 0, 0.03); box(g, 4.5, 3.5, 0.06, M.black, 0, 1.75, -0.6, 0.02)
    for (let r = 0; r < 4; r++) { box(g, 4.5, 0.08, 1.25, M.dark, 0, 0.12 + r * 1.1, 0, 0.02); if (r < 3) box(g, 4.4, 0.05, 0.03, M.soft, 0, 0.12 + r * 1.1, 0.64, 0.01) }
    const goods = []
    const can = (x, y, z, m) => { const q = group(g, x, y, z); cyl(q, 0.2, 0.58, m, 0, 0.3, 0); cyl(q, 0.17, 0.05, M.silver, 0, 0.61, 0); return q }
    const carton = (x, y, z, m) => { const q = group(g, x, y, z); box(q, 0.4, 0.74, 0.3, m, 0, 0.37, 0, 0.03); box(q, 0.28, 0.16, 0.01, M.shell, 0, 0.46, 0.155, 0.004); return q }
    const jar = (x, y, z, m) => { const q = group(g, x, y, z); box(q, 0.42, 0.44, 0.42, m, 0, 0.22, 0, 0.12); cyl(q, 0.15, 0.12, M.dark, 0, 0.5, 0); return q }
    ;[carton, can, jar].forEach((make, r) => { for (let i = 0; i < 8; i++) for (const z of [0.3, -0.2]) { const q = make(-1.92 + i * 0.548, 0.16 + r * 1.1, z, [M.silver, M.paper, M.ember, M.shell][(Math.floor(i / 2) + r) % 4]); if (z > 0) goods.push({ q, r, i, z }) } })
    const gaps = [[1, 5], [0, 2], [2, 3], [1, 1]]
    return (t) => goods.forEach((p) => { const k = gaps.findIndex(([r, i]) => r === p.r && i === p.i); if (k < 0) return; const f = (t - k / 4 + 1) % 1; const out = f < 0.3 ? ease(f / 0.3) : 1 - ease((f - 0.3) / 0.35); p.q.position.z = p.z + 1.15 * out; p.q.position.y = 0.16 + p.r * 1.1 + 0.16 * Math.sin(Math.min(1, out) * Math.PI / 2) })
  },
  // Retail: the shop is open, and the counter knows every visitor
  retail(g) {
    box(g, 5.4, 0.12, 3.9, M.black, 0, 0.06, 0.35, 0.04); box(g, 4.3, 2.9, 1.7, M.dark, 0, 1.57, -0.55, 0.06); box(g, 4.5, 0.2, 1.9, M.silver, 0, 3.08, -0.55, 0.04)
    const glow = lamp(0.55), inside = lamp(0.6); box(g, 2.35, 1.4, 0.05, inside, -0.75, 1.15, 0.31, 0.02); for (const x of [-1.95, -0.75, 0.45]) box(g, 0.05, 1.46, 0.07, M.silver, x, 1.15, 0.34, 0.01); box(g, 2.5, 0.07, 0.24, M.silver, -0.75, 0.41, 0.4, 0.02); box(g, 0.98, 1.85, 0.05, glow, 1.35, 1.06, 0.31, 0.02); box(g, 0.05, 0.4, 0.07, M.silver, 1.0, 1.05, 0.37, 0.02)
    ;[[-1.5, 0.62], [-1.0, 0.9], [-0.35, 0.5], [0.1, 0.78]].forEach(([x, h], i) => box(g, 0.28, h, 0.16, i % 2 ? M.dark : M.black, x, 0.45 + h / 2, 0.44, 0.04))
    const awning = group(g, 0, 2.5, 0.3), slats = []; for (let i = 0; i < 9; i++) { const q = group(awning, -1.96 + i * 0.49, 0, 0); const a = box(q, 0.488, 0.06, 1.05, i % 2 ? M.shell : M.ember, 0, -0.2, 0.46, 0.02); a.rotation.x = 0.42; const v = cyl(q, 0.243, 0.05, i % 2 ? M.shell : M.ember, 0, -0.42, 0.93); v.rotation.x = Math.PI / 2; slats.push(q) }
    const bag = group(g, 1.75, 0.12, 1.75); box(bag, 0.8, 0.95, 0.42, M.ember, 0, 0.48, 0, 0.03); for (const z of [-0.12, 0.12]) { const h = ring(bag, 0.18, 0.018, M.shell, 0, 0.97, z, false); h.scale.y = 1.4 } const b2 = group(g, 1.05, 0.12, 2.05); box(b2, 0.52, 0.62, 0.3, M.paper, 0, 0.31, 0, 0.03); for (const z of [-0.08, 0.08]) ring(b2, 0.12, 0.014, M.dark, 0, 0.63, z, false)
    const cam = group(g, 2.05, 2.72, 0.42); box(cam, 0.2, 0.18, 0.42, M.shell, 0, 0, 0.14, 0.06); const eye = lamp(0.9); cyl(cam, 0.06, 0.04, eye, 0, 0, 0.36).rotation.x = Math.PI / 2
    return (t) => { slats.forEach((q, i) => { q.rotation.x = 0.045 * sin(t, 2, -i * 0.6) }); bag.rotation.y = -0.3 + 0.16 * sin(t); bag.position.y = 0.12 + 0.1 * bump(t, 0.5, 0.14); b2.rotation.y = 0.35 + 0.12 * sin(t, 1, 1); cam.rotation.y = -0.45 + 0.45 * sin(t); eye.emissiveIntensity = 0.55 + 0.45 * sin(t, 2); inside.emissiveIntensity = 0.55 + 0.1 * sin(t); glow.emissiveIntensity = 0.42 + 0.3 * bump(t, 0.5, 0.2) }
  },
  // Platform plan: five levels, each one lit before the next is climbed
  grow(g) {
    const steps = [0, 1, 2, 3, 4].map((i) => { const h = 0.4 + i * 0.5, x = -2.2 + i * 1.1, m = lamp(0.2); box(g, 1.02, h, 1.9, M.dark, x, h / 2, 0, 0.06); box(g, 0.94, 0.05, 1.8, m, x, h + 0.02, 0, 0.02); box(g, 1.02, 0.12, 1.9, i === 4 ? M.ember : M.silver, x, h + 0.1, 0, 0.04); return { x, y: h + 0.16, m } })
    const cube = box(g, 0.56, 0.56, 0.56, M.ember, 0, 0, 0, 0.1)
    return (t) => { const u = t * 6, i = Math.min(4, Math.floor(u)), f = ease((u - i - 0.35) / 0.65), a = steps[i], b = steps[Math.min(4, i + 1)]; let x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f, up = i < 4 ? Math.sin(f * Math.PI) * 0.55 : 0, k = 1; if (u > 5) { k = Math.abs(1 - 2 * (u - 5)); if (u > 5.5) { x = steps[0].x; y = steps[0].y } } cube.position.set(x, y + 0.28 * k + up, 0); cube.scale.setScalar(Math.max(0.01, k)); cube.rotation.z = i < 4 ? (-f * Math.PI) / 2 : 0; steps.forEach((s, j) => { s.m.emissiveIntensity = 0.18 + 0.8 * ease((u - j + 0.35) * 3) * (1 - ease((u - 5) * 1.2)) }) }
  },
  // Enterprise plan: from one core out to every team
  rollout(g) {
    box(g, 6.2, 0.16, 6.2, M.black, 0, 0.08, 0, 0.08); const base = lamp(0.8); box(g, 1.62, 0.05, 1.62, base, 0, 0.19, 0, 0.02); box(g, 1.45, 0.95, 1.45, M.ember, 0, 0.68, 0, 0.14); box(g, 1.05, 0.08, 1.05, M.shell, 0, 1.17, 0, 0.04)
    const teams = []; for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) { const d = Math.max(Math.abs(x), Math.abs(z)); if (!d || (Math.abs(x) < 1 && Math.abs(z) < 1)) continue; const m = lamp(0.1), q = group(g, x * 1.2, 0.16, z * 1.2); if (d === 1 && x && z || d === 2 || d === 1) { box(q, 0.86, 0.04, 0.86, m, 0, 0.03, 0, 0.02); box(q, 0.76, 0.26, 0.76, d === 1 ? M.silver : M.dark, 0, 0.18, 0, 0.07); teams.push({ q, m, r: Math.hypot(x, z) }) } }
    return (t) => { base.emissiveIntensity = 0.7 + 0.3 * bump(t, 0, 0.2); teams.forEach((k) => { const b = bump(t, 0.1 + k.r * 0.17, 0.2); k.m.emissiveIntensity = 0.16 + 0.84 * b; k.q.position.y = 0.16 + 0.24 * b }) }
  },
  // Custom build: the pieces come together into one made for you
  custom(g) {
    cyl(g, 2.3, 0.18, M.black, 0, 0.09, 0); ring(g, 2.28, 0.026, M.glow, 0, 0.18, 0)
    const all = group(g, 0, 1.72, 0), parts = []; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) { if (!x && !y && !z) continue; const k = (x + 1) * 9 + (y + 1) * 3 + z + 1; parts.push({ q: box(all, 0.72, 0.72, 0.72, [M.dark, M.silver, M.dark, M.ember, M.shell][(k * 7) % 5], 0, 0, 0, 0.1), v: [x, y, z], k }) } const heart = lamp(1); box(all, 0.7, 0.7, 0.7, heart, 0, 0, 0, 0.1)
    return (t) => { const o = ease(0.5 - 0.5 * Math.cos(t * TAU)); all.rotation.y = 0.2 * sin(t); parts.forEach(({ q, v, k }) => { const d = 0.75 + o * (0.16 + ((k * 5) % 7) * 0.045); q.position.set(v[0] * d, v[1] * (0.75 + o * 0.14) , v[2] * d); q.rotation.set(o * 0.14 * v[2], o * 0.2 * v[0], o * 0.14 * v[1]) }); heart.emissiveIntensity = 0.5 + 0.5 * o }
  },
  // Public cloud: capacity rising into the cloud you already run
  cloud(g) { return sky(g, false) },
  // Private cloud: the same, inside a boundary that is yours alone
  vpc(g) { return sky(g, true) },
  // Careers, impact: one world, the work landing across it
  globe(g) {
    cyl(g, 1.5, 0.16, M.black, 0, 0.08, 0); ring(g, 1.48, 0.026, M.glow, 0, 0.17, 0); cyl(g, 0.12, 0.5, M.silver, 0, 0.35, 0)
    const w = group(g, 0, 2.05, 0); w.rotation.z = -0.32; ball(w, 1.42, M.dark, 0, 0, 0); for (const [y, r] of [[0, 1.43], [0.72, 1.235], [-0.72, 1.235]]) ring(w, r, 0.012, M.silver, 0, y, 0); for (let i = 0; i < 6; i++) { const q = ring(w, 1.43, 0.012, M.silver, 0, 0, 0, false); q.rotation.y = (i / 6) * Math.PI }
    const at = (la, lo, r = 1.43) => new THREE.Vector3(Math.cos(la) * Math.sin(lo) * r, Math.sin(la) * r, Math.cos(la) * Math.cos(lo) * r)
    const pts = [[0.25, 0.1], [0.6, 1.3], [-0.3, 2.3], [0.5, 3.4], [-0.5, 4.3], [0.2, 5.3]], pins = pts.map(([a, b]) => { const m = lamp(0.4), q = ball(w, 0.1, m, 0, 0, 0); q.position.copy(at(a, b, 1.46)); return { m, q } })
    const arcs = pts.map(([a, b], i) => { const [c, d] = pts[(i + 1) % 6], p = at(a, b), e = at(c, d), mid = p.clone().add(e).normalize().multiplyScalar(2.1), m = lamp(0.2); w.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p, mid, e), 40, 0.022, 8), m)); return m })
    return (t) => { w.rotation.y = t * TAU; pins.forEach(({ m, q }, i) => { const b = bump(t, i / 6, 0.16); m.emissiveIntensity = 0.45 + 0.55 * b; q.scale.setScalar(1 + 0.6 * b) }); arcs.forEach((m, i) => { m.emissiveIntensity = 0.22 + 0.75 * bump(t, i / 6 + 0.08, 0.16) }) }
  },
  // Careers, growth: lift-off
  rocket(g) {
    cyl(g, 1.7, 0.2, M.black, 0, 0.1, 0); const rings = [1.66, 1.2, 0.75].map((r) => { const m = lamp(0.4); ring(g, r, 0.03, m, 0, 0.21, 0); return m })
    const r = group(g, 0, 1.2, 0), prof = [[0, 0], [0.42, 0], [0.56, 0.5], [0.6, 1.1], [0.5, 1.7], [0.28, 2.2], [0, 2.5]].map(([a, b]) => new THREE.Vector2(a, b)); add(r, new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(40), 56), M.shell))
    const nose = [[0.43, 1.88], [0.3, 2.2], [0, 2.56]].map(([a, b]) => new THREE.Vector2(a, b)); add(r, new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(nose).getPoints(20), 56), M.ember)); ring(r, 0.605, 0.03, M.silver, 0, 0.95, 0)
    const port = cyl(r, 0.23, 0.1, M.silver, 0, 1.42, 0.56); port.rotation.x = Math.PI / 2 - 0.06; const pane = cyl(r, 0.165, 0.04, M.glow, 0, 1.42, 0.61); pane.rotation.x = Math.PI / 2 - 0.06; cyl(r, 0.42, 0.22, M.dark, 0, -0.08, 0, 0.32)
    const fin = new THREE.Shape(); fin.moveTo(0, 0.75); fin.quadraticCurveTo(0.55, 0.45, 0.6, -0.35); fin.lineTo(0, 0.05); for (let i = 0; i < 3; i++) { const q = group(r); q.rotation.y = (i / 3) * TAU + Math.PI / 6; extrude(q, fin, 0.06, M.ember, 0.5, 0.05, -0.03, 0.02) }
    const flame = group(r, 0, -0.18, 0), hot = lamp(1); const f1 = add(flame, new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.9, 32), hot), 0, -0.45, 0); f1.rotation.x = Math.PI
    const puffs = Array.from({ length: 9 }, (_, i) => ({ q: ball(g, 0.3, i % 2 ? M.shell : M.silver, 0, 0, 0), a: (i / 9) * TAU, o: i / 9 }))
    return (t) => { r.position.y = 1.45 + 0.16 * sin(t); r.rotation.y = 0.25 * sin(t, 1, 1); flame.scale.set(1 + 0.08 * sin(t, 6), 1 + 0.16 * sin(t, 5), 1 + 0.08 * sin(t, 6)); rings.forEach((m, i) => { m.emissiveIntensity = 0.3 + 0.7 * bump(t * 2, (2 - i) / 3, 0.3) }); puffs.forEach(({ q, a, o }) => { const f = (t * 2 + o) % 1; q.position.set(Math.cos(a) * (0.3 + 1.25 * f), 0.35 + 0.14 * f, Math.sin(a) * (0.3 + 1.25 * f)); q.scale.setScalar(0.05 + 0.95 * Math.sin(f * Math.PI)) }) }
  },
  // Careers, ideas: a bulb that keeps coming on, pencils round it
  idea(g) {
    cyl(g, 1.9, 0.18, M.black, 0, 0.09, 0); ring(g, 1.88, 0.026, M.glow, 0, 0.18, 0)
    const b = group(g, 0, 1.2, 0), skin = new THREE.MeshPhysicalMaterial({ color: 0xff6301, emissive: EMBER, emissiveIntensity: 0.3, roughness: 0.18, clearcoat: 1 }); const prof = [[0.36, 0], [0.42, 0.24], [0.72, 0.68], [0.95, 1.2], [0.86, 1.72], [0.5, 2.05], [0, 2.16]].map(([x, y]) => new THREE.Vector2(x, y)); add(b, new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(48), 64), skin))
    for (let i = 0; i < 4; i++) { cyl(b, 0.4 - i * 0.02, 0.1, i % 2 ? M.dark : M.silver, 0, -0.07 - i * 0.12, 0) } ball(b, 0.2, M.black, 0, -0.52, 0)
    const pens = [0, 1, 2].map((i) => { const q = group(g), p = group(q, 1.75, 1.9, 0); p.rotation.z = 0.5; cyl(p, 0.12, 1.3, [M.shell, M.ember, M.silver][i], 0, 0, 0); const tip = cyl(p, 0.12, 0.3, M.paper, 0, -0.8, 0, 0.12); tip.geometry = new THREE.ConeGeometry(0.12, 0.3, 32); tip.rotation.x = Math.PI; cyl(p, 0.125, 0.14, M.dark, 0, 0.7, 0); return { q, p, o: i / 3 } })
    return (t) => { skin.emissiveIntensity = 0.12 + 0.5 * bump(t * 2, 0.5, 0.45); b.position.y = 1.25 + 0.08 * sin(t); pens.forEach(({ q, p, o }) => { q.rotation.y = (t + o) * TAU; p.position.y = 1.9 + 0.16 * sin(t, 2, o * TAU) }) }
  },
  // Careers, together: one table, four seats, one thing being built
  desk(g) {
    cyl(g, 1.75, 0.14, M.dark, 0, 1.15, 0); ring(g, 1.76, 0.03, M.glow, 0, 1.15, 0); cyl(g, 0.22, 1.1, M.silver, 0, 0.55, 0); cyl(g, 0.8, 0.08, M.black, 0, 0.04, 0)
    const lids = [0, 1, 2, 3].map((i) => { const s = group(g); s.rotation.y = (i / 4) * TAU + Math.PI / 4; const c = i === 0 ? M.ember : M.shell; box(s, 0.9, 0.14, 0.85, c, 0, 0.72, 2.35, 0.07); const back = box(s, 0.9, 0.95, 0.13, c, 0, 1.3, 2.78, 0.06); back.rotation.x = 0.1; cyl(s, 0.06, 0.62, M.silver, 0, 0.36, 2.35); cyl(s, 0.4, 0.06, M.black, 0, 0.04, 2.35); box(s, 0.62, 0.04, 0.42, M.silver, 0, 1.25, 1.35, 0.02); const l = group(s, 0, 1.27, 1.13); l.rotation.x = -0.3; box(l, 0.62, 0.42, 0.04, M.silver, 0, 0.21, 0, 0.02); const m = lamp(0.4); box(l, 0.54, 0.34, 0.01, m, 0, 0.21, 0.025, 0.004); return m })
    const cubes = Array.from({ length: 4 }, (_, i) => box(g, 0.4, 0.4, 0.4, [M.ember, M.silver, M.ember, M.shell][i], 0, 0, 0, 0.06))
    return (t0) => { const t = (t0 + 0.72) % 1; lids.forEach((m, i) => { m.emissiveIntensity = 0.35 + 0.6 * bump(t, i / 4, 0.2) }); cubes.forEach((q, i) => { const up = ease((t - i * 0.14) / 0.14), out = ease((t - 0.82) / 0.16); q.position.set(0, 1.44 + i * 0.41 + 1.2 * (1 - up), 0); q.rotation.y = (1 - up) * 1.6 + i * 0.12; q.scale.setScalar(Math.max(0.01, up * (1 - out))) }) }
  },
  // Infrastructure, hosting: three racks, every shelf working
  racks(g) {
    box(g, 6, 0.14, 2.9, M.black, 0, 0.07, 0, 0.05); const units = []
    for (let k = 0; k < 3; k++) { const x = -1.8 + k * 1.8; box(g, 1.55, 3.3, 1.7, M.dark, x, 1.79, -0.1, 0.07); box(g, 1.3, 3.02, 0.06, M.black, x, 1.79, 0.76, 0.03); for (let i = 0; i < 7; i++) { const q = group(g, x, 0.55 + i * 0.415, 0.82); box(q, 1.2, 0.33, 0.14, i === 3 && k === 1 ? M.ember : (i + k) % 4 === 0 ? M.silver : M.dark, 0, 0, 0, 0.03); const m = lamp(0.4); box(q, 0.46, 0.05, 0.02, m, -0.26, 0, 0.08, 0.008); for (let d = 0; d < 3; d++) box(q, 0.05, 0.05, 0.02, d ? M.silver : m, 0.26 + d * 0.12, 0, 0.08, 0.008); units.push({ q, m, k, i }) } }
    const hero = units.find((u) => u.k === 1 && u.i === 3)
    return (t) => { units.forEach(({ m, k, i }) => { m.emissiveIntensity = 0.22 + 0.78 * bump(t * 2, (i / 7 + k * 0.33) % 1, 0.22) }); hero.q.position.z = 0.82 + 0.55 * ease(0.5 - 0.5 * Math.cos(t * TAU)) }
  },
  // Infrastructure, inferencing: a card reserved for you, fans turning
  gpu(g) {
    box(g, 5.6, 0.12, 2.9, M.black, 0, 0.06, 0, 0.05); const c = group(g, 0, 1.55, 0); c.rotation.x = -0.12
    box(c, 4.9, 2.1, 0.62, M.dark, 0, 0, 0, 0.12); box(c, 4.7, 0.05, 0.64, M.glow, 0, 0.9, 0.0, 0.02); box(c, 0.09, 2.5, 0.8, M.silver, -2.5, -0.1, 0, 0.02); box(c, 2.6, 0.24, 0.08, M.ember, 0.2, -1.12, -0.15, 0.02); for (let i = 0; i < 12; i++) box(c, 0.1, 0.12, 0.1, M.silver, -0.95 + i * 0.21, -1.16, -0.15, 0.01)
    const fans = [-1.2, 1.2].map((x) => { cyl(c, 0.94, 0.06, M.black, x, -0.06, 0.31).rotation.x = Math.PI / 2; ring(c, 0.92, 0.035, M.glow, x, -0.06, 0.35, false); const f = group(c, x, -0.06, 0.4); for (let i = 0; i < 9; i++) { const b = group(f); b.rotation.z = (i / 9) * TAU; const q = box(b, 0.24, 0.62, 0.035, M.shell, 0, 0.5, 0, 0.015); q.rotation.y = 0.55 } cyl(f, 0.22, 0.12, M.ember, 0, 0, 0).rotation.x = Math.PI / 2; return f })
    return (t) => { fans.forEach((f, i) => { f.rotation.z = (i ? 1 : -1) * t * TAU * 2 / 9 * 4 }); c.position.y = 1.6 + 0.05 * sin(t); c.rotation.y = 0.14 * sin(t) }
  },
  // Infrastructure, training: signals crossing the layers until they agree
  train(g) {
    box(g, 6, 0.14, 2.6, M.black, 0, 0.07, 0, 0.05); const cols = [3, 4, 4, 2].map((n, c) => Array.from({ length: n }, (_, i) => { const m = c === 3 ? M.ember.clone() : (c % 2 ? M.shell : M.silver).clone(); m.emissive = EMBER.clone(); m.emissiveIntensity = 0; const p = new THREE.Vector3(-2.4 + c * 1.6, 1.85 + (i - (n - 1) / 2) * 0.86, 0); return { m, p, q: ball(g, 0.27, m, p.x, p.y, p.z), c } }))
    const links = []; for (let c = 0; c < 3; c++) cols[c].forEach((a, i) => cols[c + 1].forEach((b, j) => { const m = lamp(0.1), d = b.p.clone().sub(a.p), q = add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, d.length(), 8), m)); q.position.copy(a.p).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); links.push({ m, c, k: ((i * 5 + j * 3) % 4) / 4 }) }))
    return (t) => { cols.flat().forEach(({ m, q, c }) => { const b = bump(t * 2, c / 4, 0.24); m.emissiveIntensity = 0.75 * b; q.scale.setScalar(1 + 0.16 * b) }); links.forEach(({ m, c, k }) => { m.emissiveIntensity = 0.12 + 0.85 * bump(t * 2, (c + 0.5) / 4, 0.2) * (0.35 + 0.65 * bump(t, k, 0.4)) }) }
  },
  // Infrastructure, hosted: the data centre itself
  centre(g) {
    box(g, 6, 0.14, 4.4, M.black, 0, 0.07, 0, 0.05); box(g, 4.6, 1.5, 2.8, M.dark, 0, 0.89, -0.3, 0.06); box(g, 4.75, 0.14, 2.95, M.silver, 0, 1.7, -0.3, 0.03); const bays = Array.from({ length: 6 }, (_, i) => { const m = lamp(0.5); box(g, 0.5, 0.95, 0.05, m, -1.85 + i * 0.74, 0.8, 1.11, 0.02); return m }); box(g, 4.4, 0.05, 0.04, M.glow, 0, 1.46, 1.12, 0.01)
    const fans = []; for (let x = 0; x < 4; x++) for (let z = 0; z < 2; z++) { const q = group(g, -1.6 + x * 1.07, 1.77, -0.85 + z * 1.1); box(q, 0.82, 0.36, 0.82, x === 2 && z ? M.ember : M.shell, 0, 0.18, 0, 0.06); cyl(q, 0.32, 0.03, M.black, 0, 0.37, 0); const f = group(q, 0, 0.4, 0); for (let i = 0; i < 4; i++) { const b = group(f); b.rotation.y = (i / 4) * TAU; box(b, 0.1, 0.02, 0.26, M.silver, 0, 0, 0.15, 0.008) } fans.push(f) }
    const vans = [0, 1].map((i) => { const v = group(g, 0, 0.14, 1.72); box(v, 0.66, 0.34, 0.3, i ? M.shell : M.ember, 0, 0.24, 0, 0.05); for (const x of [-0.2, 0.2]) cyl(v, 0.08, 0.32, M.dark, x, 0.08, 0).rotation.x = Math.PI / 2; return { v, i } })
    return (t) => { fans.forEach((f, i) => { f.rotation.y = (i % 2 ? 1 : -1) * t * Math.PI * 3 }); bays.forEach((m, i) => { m.emissiveIntensity = 0.35 + 0.6 * bump(t, i / 6, 0.22) }); vans.forEach(({ v, i }) => { const f = (t + i / 2) % 1; v.position.x = -2.6 + 5.2 * f; v.scale.setScalar(Math.max(0.01, Math.min(1, f * 9, (1 - f) * 9))) }) }
  },
  // CommandCore, the agentic layer: an arm that plans, picks and places
  arm(g) {
    box(g, 5.8, 0.14, 3, M.black, 0, 0.07, 0, 0.05); cyl(g, 0.72, 0.36, M.dark, 0, 0.32, 0); ring(g, 0.72, 0.026, M.glow, 0, 0.5, 0); const L = 1.75, sh = group(g, 0, 0.75, 0); cyl(sh, 0.34, 0.7, M.silver, 0, 0, 0).rotation.x = Math.PI / 2
    const up = group(sh); box(up, 0.42, L, 0.42, M.shell, 0, L / 2, 0, 0.16); const el = group(up, 0, L, 0); cyl(el, 0.28, 0.6, M.ember, 0, 0, 0).rotation.x = Math.PI / 2; box(el, 0.32, L, 0.34, M.shell, 0, L / 2, 0, 0.13); const wr = group(el, 0, L, 0); ball(wr, 0.2, M.silver, 0, 0, 0); box(wr, 0.56, 0.12, 0.3, M.dark, 0, -0.2, 0, 0.03); const jaws = [-1, 1].map((s) => box(wr, 0.07, 0.36, 0.24, M.silver, s * 0.26, -0.4, 0, 0.02))
    for (const x of [-2.1, 2.1]) { box(g, 1.1, 0.06, 1.1, M.dark, x, 0.17, 0, 0.02); ring(g, 0.44, 0.016, M.glow, x, 0.21, 0) } const load = box(g, 0.44, 0.44, 0.44, M.ember, 0, 0, 0, 0.06)
    const key = [[0, -2.1, 1.05], [0.12, -2.1, 0.8], [0.2, -2.1, 1.9], [0.4, 0.3, 3.4], [0.56, 2.1, 1.9], [0.64, 2.1, 0.8], [0.72, 2.1, 1.05], [0.86, 0.3, 3.2], [1, -2.1, 1.05]]
    return (t0) => { const t = (t0 + 0.3) % 1; let k = 0; while (k < key.length - 2 && t >= key[k + 1][0]) k++; const [a, x0, y0] = key[k], [b, x1, y1] = key[k + 1], f = ease((t - a) / (b - a)), x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f
      const dx = x, dy = y - 0.75, d = Math.min(2 * L - 0.02, Math.hypot(dx, dy)), base = Math.atan2(dx, dy), bend = Math.acos(d / (2 * L)), turn = Math.max(-1, Math.min(1, (x - 0.3) * 0.9)); const A = base - bend * turn, B = 2 * bend * turn; up.rotation.z = -A; el.rotation.z = -B; wr.rotation.z = A + B
      const held = t >= 0.12 && t < 0.64; jaws.forEach((q, i) => { q.position.x = (i ? 1 : -1) * (held ? 0.25 : 0.32) }); const ax = Math.sin(A) * L + Math.sin(A + B) * L, ay = 0.75 + Math.cos(A) * L + Math.cos(A + B) * L; if (held) { load.position.set(ax, ay - 0.42, 0); load.scale.setScalar(1) } else if (t < 0.12) { load.position.set(-2.1, 0.42, 0); load.scale.setScalar(ease(t / 0.09) || 0.01) } else { load.position.set(2.1, 0.42, 0); load.scale.setScalar(Math.max(0.01, 1 - ease((t - 0.84) / 0.14))) } }
  },
  // CommandCore, the applications: windows opening out of one box
  suite(g) {
    box(g, 5.4, 0.14, 3.4, M.black, 0, 0.07, 0, 0.05); box(g, 1.5, 3, 2, M.dark, -1.6, 1.64, -0.2, 0.1); for (let i = 0; i < 9; i++) box(g, 1.1, 0.05, 0.03, i === 4 ? M.glow : M.silver, -1.6, 0.6 + i * 0.25, 0.82, 0.01); box(g, 0.04, 2.7, 0.04, M.glow, -0.83, 1.64, 0.76, 0.01)
    const win = [[0.35, 2.55, 0], [1.85, 2.55, 1], [0.35, 1.05, 2], [1.85, 1.05, 3]].map(([x, y, i]) => { const q = group(g, x, y, 0.35), m = lamp(0.5); box(q, 1.36, 1.24, 0.1, i === 1 ? M.ember : M.shell, 0, 0, 0, 0.08); box(q, 1.2, 0.03, 0.02, M.dark, 0, 0.42, 0.055, 0.006); const n = i === 1 ? M.dark : m; if (i === 0) [0.3, 0.5, 0.4, 0.66].forEach((h, k) => box(q, 0.16, h, 0.04, k === 3 ? n : M.dark, -0.42 + k * 0.28, -0.46 + h / 2, 0.06, 0.02)); if (i === 1) { ring(q, 0.27, 0.07, M.dark, 0, -0.1, 0.07, false) } if (i === 2) for (let k = 0; k < 3; k++) { box(q, 0.16, 0.16, 0.04, k === 1 ? n : M.dark, -0.42, 0.18 - k * 0.27, 0.06, 0.03); box(q, 0.7, 0.07, 0.04, M.dark, 0.12, 0.18 - k * 0.27, 0.06, 0.02) } if (i === 3) { box(q, 0.76, 0.34, 0.05, n, -0.1, 0.12, 0.06, 0.1); box(q, 0.6, 0.28, 0.05, M.dark, 0.18, -0.3, 0.06, 0.1) } return { q, m, x, y, i } })
    return (t0) => win.forEach(({ q, m, x, y, i }) => { const t = (t0 + 0.6) % 1, f = ease((t - i * 0.1) / 0.2) * (1 - ease((t - 0.8) / 0.16)); q.position.set(-1.6 + (x + 1.6) * f, 1.6 + (y - 1.6) * f + 0.04 * sin(t, 2, i), -0.1 + 0.5 * f); q.scale.setScalar(0.15 + 0.85 * f); q.rotation.y = (1 - f) * 0.8; m.emissiveIntensity = 0.5 + 0.4 * bump(t, 0.35 + i * 0.1, 0.15) })
  },
  // Specialist agents: a headset, and the questions it answers
  headset(g) {
    cyl(g, 1.7, 0.18, M.black, 0, 0.09, 0); ring(g, 1.68, 0.026, M.glow, 0, 0.18, 0); const h = group(g, 0, 1.95, 0), band = add(h, new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.12, 20, 80, Math.PI), M.shell)); band.scale.z = 1.8; const pad = add(h, new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.07, 16, 80, Math.PI * 0.6), M.ember)); pad.rotation.z = Math.PI * 0.2; pad.scale.z = 2.4
    for (const s of [-1, 1]) { const c = cyl(h, 0.55, 0.34, M.dark, s * 1.22, -0.18, 0); c.rotation.z = Math.PI / 2; const p = cyl(h, 0.5, 0.2, M.ember, s * 1.0, -0.18, 0); p.rotation.z = Math.PI / 2; const r = ring(h, 0.36, 0.03, M.glow, s * 1.4, -0.18, 0, false); r.rotation.y = Math.PI / 2 }
    add(h, new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-1.25, -0.5, 0.25), new THREE.Vector3(-1.15, -1.1, 0.9), new THREE.Vector3(-0.35, -0.95, 1.15)), 30, 0.05, 12), M.silver)); const mic = lamp(0.8); ball(h, 0.14, mic, -0.3, -0.94, 1.16)
    const talk = [[-2.3, 2.9, 0], [2.35, 2.5, 1], [2.1, 1.1, 2]].map(([x, y, i]) => { const q = group(g, x, y, 0.3); box(q, 1.2, 0.7, 0.16, i === 1 ? M.ember : M.shell, 0, 0, 0, 0.2); const tail = box(q, 0.26, 0.26, 0.14, i === 1 ? M.ember : M.shell, x < 0 ? 0.36 : -0.36, -0.34, 0, 0.04); tail.rotation.z = Math.PI / 4; const dots = [-0.28, 0, 0.28].map((d) => ball(q, 0.075, i === 1 ? M.black : M.dark, d, 0, 0.1)); return { q, dots, y, i } })
    return (t) => { h.rotation.y = 0.35 + 0.22 * sin(t); h.position.y = 2.2 + 0.05 * sin(t, 2); mic.emissiveIntensity = 0.5 + 0.5 * Math.abs(sin(t, 4)); talk.forEach(({ q, dots, y, i }) => { const b = bump(t, i / 3 + 0.16, 0.32); q.scale.setScalar(Math.max(0.01, 0.6 + 0.4 * ease(b * 2.4))); q.position.y = y + 0.1 * b; dots.forEach((d, k) => { d.position.y = 0.09 * bump(t * 3, k / 4, 0.2) }) }) }
  },
  // Manufacturing: the plant, shift after shift
  plant(g) {
    box(g, 6, 0.14, 3.8, M.black, 0, 0.07, 0, 0.05); box(g, 3.9, 1.35, 2.2, M.dark, -0.6, 0.8, -0.2, 0.05); const tooth = new THREE.Shape(); tooth.moveTo(0, 0); tooth.lineTo(1.26, 0); tooth.lineTo(0, 0.72); tooth.lineTo(0, 0); for (let i = 0; i < 3; i++) { extrude(g, tooth, 2.1, i === 1 ? M.ember : M.silver, -2.5 + i * 1.29, 1.5, -1.25, 0.02); box(g, 0.03, 0.5, 1.8, M.soft, -2.55 + i * 1.29, 1.8, -0.2, 0.01) }
    const lit = Array.from({ length: 5 }, (_, i) => { const m = lamp(0.5); box(g, 0.48, 0.5, 0.05, m, -2.15 + i * 0.77, 0.92, 0.91, 0.02); return m }); const stacks = [[1.85, 3.1], [2.5, 2.5]].map(([x, h]) => { cyl(g, 0.27, h, M.shell, x, h / 2 + 0.1, -0.5, 0.2); ring(g, 0.23, 0.045, M.ember, x, h - 0.15, -0.5); return [x, h] }); box(g, 1.3, 0.75, 1.3, M.dark, 2.15, 0.5, 0.5, 0.05); const door = lamp(0.7); box(g, 0.7, 0.5, 0.05, door, 2.15, 0.42, 1.16, 0.02)
    const puff = stacks.flatMap(([x, h], k) => [0, 1, 2, 3].map((i) => ({ q: ball(g, 0.24, M.shell, x, 0, -0.5), h, o: i / 4 + k * 0.12, x }))), crates = [0, 1, 2].map((i) => box(g, 0.36, 0.36, 0.36, i ? M.silver : M.ember, 0, 0.34, 1.5, 0.04))
    return (t) => { lit.forEach((m, i) => { m.emissiveIntensity = 0.4 + 0.55 * bump(t, i / 5, 0.24) }); puff.forEach(({ q, h, o, x }) => { const f = (t + o) % 1; q.position.set(x + 0.45 * f * f, h + 0.1 + f * 0.95, -0.5); q.scale.setScalar(0.1 + 1.1 * Math.sin(f * Math.PI)) }); crates.forEach((q, i) => { const f = (t + i / 3) % 1; q.position.x = 2.1 - 4.6 * f; q.scale.setScalar(Math.max(0.01, Math.min(1, f * 8, (1 - f) * 8))) }) }
  },
  // Company menu, people
  team(g) {
    cyl(g, 2.7, 0.18, M.black, 0, 0.09, 0); ring(g, 2.68, 0.026, M.glow, 0, 0.18, 0); const P = [[0, 0.75, 1.15, M.ember], [-1.15, 0.25, 1, M.shell], [1.15, 0.25, 1, M.shell], [-0.62, -0.95, 1, M.silver], [0.62, -0.95, 1, M.silver], [-1.85, -0.75, 0.9, M.dark], [1.85, -0.75, 0.9, M.dark]].map(([x, z, k, m]) => { const q = group(g, x, 0.18, z); q.scale.setScalar(k); const pr = [[0.5, 0], [0.5, 0.1], [0.34, 0.55], [0.26, 1.0], [0.34, 1.2], [0, 1.24]].map(([a, b]) => new THREE.Vector2(a, b)); add(q, new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(40), 48), m)); ball(q, 0.36, m, 0, 1.55, 0); return q })
    return (t) => P.forEach((q, i) => { q.position.y = 0.18 + 0.2 * bump(t, i / 7, 0.14) })
  },
  // Company menu, partners: two pieces that fit
  fit(g) {
    box(g, 5.6, 0.12, 3, M.black, 0, 0.06, 0, 0.05); const piece = (knob) => { const s = new THREE.Shape(); s.moveTo(-0.95, -0.95); if (knob) { s.lineTo(0.95, -0.95); s.lineTo(0.95, -0.25); s.absarc(1.22, 0, 0.36, -2.35, 2.35, false); s.lineTo(0.95, 0.25); s.lineTo(0.95, 0.95) } else { s.lineTo(0.95, -0.95); s.lineTo(0.95, 0.95) } s.lineTo(-0.95, 0.95); if (!knob) { s.lineTo(-0.95, 0.27); s.absarc(-0.68, 0, 0.39, 2.35, -2.35, true); s.lineTo(-0.95, -0.27) } s.lineTo(-0.95, -0.95); return s }
    const a = group(g, -1.2, 1.4, 0), b = group(g, 1.2, 1.4, 0); extrude(a, piece(true), 0.5, M.ember, 0, 0, -0.25, 0.05); extrude(b, piece(false), 0.5, M.shell, 0, 0, -0.25, 0.05)
    return (t) => { const o = 0.16 + 0.3 * ease(0.5 + 0.5 * Math.cos(t * TAU)); a.position.x = -0.98 - o; b.position.x = 0.98 + o; a.rotation.y = 0.12 * o; b.rotation.y = -0.12 * o }
  },
  // Company menu, careers: the door is open
  door(g) {
    for (let i = 0; i < 3; i++) box(g, 3.6 - i * 0.5, 0.2, 2.6 - i * 0.6, i === 2 ? M.silver : M.dark, 0, 0.1 + i * 0.2, 0.7 - i * 0.3, 0.03); box(g, 0.24, 3.1, 0.4, M.shell, -0.92, 2.15, -0.1, 0.04); box(g, 0.24, 3.1, 0.4, M.shell, 0.92, 2.15, -0.1, 0.04); box(g, 2.08, 0.24, 0.4, M.shell, 0, 3.75, -0.1, 0.04); box(g, 1.62, 3, 0.05, lamp(0.95), 0, 2.12, -0.24, 0.01)
    const h = group(g, -0.8, 2.12, 0.1), leaf = group(h); box(leaf, 1.58, 2.98, 0.1, M.dark, 0.79, 0, 0, 0.03); for (const y of [0.75, -0.7]) box(leaf, 1.1, 1.1, 0.03, M.black, 0.79, y, 0.06, 0.02); ball(leaf, 0.09, M.ember, 1.42, -0.05, 0.14); box(g, 1.4, 0.03, 0.6, M.ember, 0, 0.32, 1.25, 0.02)
    return (t) => { h.rotation.y = -1.75 + 0.2 * sin(t) }
  },
  // Blog, sovereign AI: the lock is on your own ground
  lock(g) {
    cyl(g, 2.1, 0.18, M.black, 0, 0.09, 0); ring(g, 2.08, 0.026, M.glow, 0, 0.18, 0); box(g, 2.5, 0.26, 1.7, M.dark, 0, 0.34, 0, 0.06); box(g, 2.3, 0.05, 1.5, M.glow, 0, 0.49, 0, 0.02); const q = group(g, 0, 1.55, 0); box(q, 2, 1.65, 0.8, M.ember, 0, 0, 0, 0.18); add(q, new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.14, 20, 60, Math.PI), M.silver), 0, 1.15, 0); for (const x of [-0.62, 0.62]) cyl(q, 0.14, 0.5, M.silver, x, 0.95, 0); cyl(q, 0.22, 0.06, M.black, 0, 0.12, 0.4).rotation.x = Math.PI / 2; box(q, 0.16, 0.5, 0.06, M.black, 0, -0.16, 0.4, 0.03)
    return (t) => { q.position.y = 1.58 + 0.06 * sin(t) }
  },
  // Blog, air-gapped or cloud: two islands, and the cable that is not joined
  gap(g) {
    cyl(g, 1.25, 0.2, M.black, -1.75, 0.1, 0); ring(g, 1.23, 0.03, M.glow, -1.75, 0.2, 0); box(g, 1.1, 1.75, 1.1, M.dark, -1.75, 1.08, 0, 0.08); for (let i = 0; i < 5; i++) box(g, 0.8, 0.05, 0.03, i === 2 ? M.glow : M.silver, -1.75, 0.55 + i * 0.27, 0.56, 0.01); cyl(g, 1.25, 0.2, M.black, 1.75, 0.1, 0); ring(g, 1.23, 0.03, M.silver, 1.75, 0.2, 0); const c = group(g, 1.75, 1.75, 0); for (const [x, y, z, r] of [[-0.62, -0.1, 0, 0.42], [-0.1, 0.18, 0, 0.6], [0.52, 0, 0, 0.48], [0.1, -0.16, 0.32, 0.42]]) ball(c, r, M.shell, x, y, z)
    for (const s of [-1, 1]) { const w = add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.55, 20), M.ember), s * 0.62, 0.42, 0.9); w.rotation.z = Math.PI / 2; box(g, 0.34, 0.34, 0.34, M.ember, s * 0.3, 0.42, 0.9, 0.06); if (s > 0) for (const z of [-0.08, 0.08]) box(g, 0.2, 0.05, 0.05, M.silver, 0.06, 0.42, 0.9 + z, 0.01) }
    return (t) => { c.position.y = 1.75 + 0.06 * sin(t) }
  },
  // Blog, an operating system for agents: the layers, opened up
  layers(g) {
    box(g, 3.6, 0.14, 3.6, M.black, 0, 0.07, 0, 0.06); const s = [M.dark, M.silver, M.shell, M.ember].map((m, i) => { const q = group(g, 0, 0.5 + i * 0.75, 0); box(q, 2.7, 0.24, 2.7, m, 0, 0, 0, 0.1); if (i < 3) { box(q, 1.7, 0.03, 1.7, M.soft, 0, 0.135, 0, 0.02); for (const [x, z] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) cyl(q, 0.045, 0.75, M.silver, x, 0.38, z) } else for (let k = 0; k < 4; k++) box(q, 0.75, 0.1, 0.75, M.black, k % 2 ? 0.55 : -0.55, 0.16, k > 1 ? 0.55 : -0.55, 0.05); return q })
    return (t) => s.forEach((q, i) => { q.position.y = 0.5 + i * (0.75 + 0.04 * sin(t)) })
  },
  // Blog, HPC that pays: the chip and what it returns
  chip(g) {
    box(g, 3.5, 0.2, 3.5, M.black, -0.6, 0.1, 0, 0.08); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { box(g, 0.14, 0.06, 0.42, M.silver, -1.88 + i * 0.32, 0.24, s * 1.32, 0.01); box(g, 0.42, 0.06, 0.14, M.silver, -0.6 + s * 1.32, 0.24, -1.28 + i * 0.32, 0.01) } box(g, 2.3, 0.05, 2.3, M.glow, -0.6, 0.24, 0, 0.02); box(g, 2.15, 0.34, 2.15, M.dark, -0.6, 0.42, 0, 0.08); box(g, 1.3, 0.08, 1.3, M.silver, -0.6, 0.62, 0, 0.05)
    ;[[1.9, 1.35, 3], [2.55, 0.35, 5], [2.0, -0.75, 8]].forEach(([x, z, n]) => { for (let i = 0; i < n; i++) cyl(g, 0.42, 0.13, i % 3 === 2 ? M.silver : M.ember, x + (rnd() - 0.5) * 0.05, 0.07 + i * 0.15, z) })
    return () => {}
  },
  // Results: the whole service floor in front of one cockpit
  floor(g) {
    box(g, 6, 0.14, 4.6, M.black, 0, 0.07, 0, 0.05)
    const wall = group(g, 0, 0.14, -1.75), tiles = []; box(wall, 4.9, 2.5, 0.16, M.dark, 0, 1.5, 0, 0.08); box(wall, 1.2, 0.24, 0.5, M.black, 0, 0.12, 0)
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const m = lamp(0.4); box(wall, 1.02, 0.94, 0.05, (i + j) % 3 ? M.black : M.shell, -1.71 + i * 1.14, 0.98 + j * 1.06, 0.09, 0.05); for (let k = 0; k < 4; k++) box(wall, 0.13, 0.16 + 0.13 * ((i * 3 + j * 5 + k * 2) % 5), 0.04, k === (i + j) % 4 ? m : M.silver, -2.04 + i * 1.14 + k * 0.22, 0.64 + j * 1.06 + (0.16 + 0.13 * ((i * 3 + j * 5 + k * 2) % 5)) / 2, 0.13, 0.02); tiles.push(m) }
    const seats = []
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { const q = group(g, -2.2 + c * 1.1, 0.14, -0.55 + r * 0.95), m = lamp(0.4), hot = (r * 5 + c) % 4 === 1; box(q, 0.86, 0.07, 0.42, M.silver, 0, 0.36, 0, 0.02); for (const x of [-0.36, 0.36]) box(q, 0.06, 0.34, 0.36, M.dark, x, 0.17, 0, 0.01); box(q, 0.5, 0.34, 0.04, M.dark, 0, 0.6, -0.06, 0.02); box(q, 0.44, 0.28, 0.02, m, 0, 0.6, -0.035, 0.01); ball(q, 0.13, hot ? M.ember : M.shell, 0, 0.62, 0.34); pill(q, 0.13, 0.14, hot ? M.ember : M.shell, 0, 0.32, 0.34); seats.push([m, r, c]) }
    return (t) => { seats.forEach(([m, r, c]) => { m.emissiveIntensity = 0.35 + 0.6 * bump(t, (c + r * 2) / 9, 0.2) }); tiles.forEach((m, i) => { m.emissiveIntensity = 0.45 + 0.55 * bump(t, i / 8, 0.25) }) }
  },
  // Results: mixed parts go through one gate and come out known
  parts(g) {
    box(g, 6.4, 0.14, 2.7, M.black, 0, 0.07, 0, 0.05); box(g, 6.1, 0.22, 1.5, M.dark, 0, 0.32, 0, 0.08); for (const z of [-0.8, 0.8]) box(g, 6.1, 0.08, 0.07, M.silver, 0, 0.47, z, 0.02)
    const arch = group(g, 0, 0.14, 0); for (const z of [-1.0, 1.0]) box(arch, 0.7, 2.1, 0.24, M.shell, 0, 1.05, z, 0.06); box(arch, 0.7, 0.34, 2.24, M.shell, 0, 2.25, 0, 0.06); const beam = lamp(0.8); box(arch, 0.07, 1.5, 0.03, beam, 0.2, 1.2, 0.86, 0.01); box(arch, 0.07, 0.03, 1.7, beam, 0.2, 2.06, 0, 0.01); box(arch, 0.05, 0.05, 1.5, M.glow, 0.36, 2.25, 0, 0.01)
    const make = (q, k, m) => { if (k === 0) { ring(q, 0.2, 0.09, m, 0, 0.1, 0) } else if (k === 1) { cyl(q, 0.12, 0.42, m, 0, 0.21, 0); cyl(q, 0.23, 0.14, m, 0, 0.07, 0) } else if (k === 2) { cyl(q, 0.27, 0.16, m, 0, 0.08, 0); for (let i = 0; i < 8; i++) { const b = group(q); b.rotation.y = (i / 8) * TAU; box(b, 0.12, 0.16, 0.14, m, 0, 0.08, 0.3, 0.02) } } else box(q, 0.42, 0.3, 0.42, m, 0, 0.15, 0, 0.04) }
    const row = Array.from({ length: 8 }, (_, i) => [0, 1].map((k) => { const q = group(g), z = [-0.36, 0.36][k], raw = group(q), done = group(q); make(raw, (i + k * 2) % 4, i % 2 ? M.silver : M.dark); raw.rotation.y = i * 1.3; make(done, (i + k * 2) % 4, M.ember); return { q, z, raw, done, i } })).flat()
    return (t) => { beam.emissiveIntensity = 0.7 + 0.3 * sin(t, 8); row.forEach(({ q, z, raw, done, i }) => { const f = ((i + t) / 8) % 1, x = -2.8 + 5.6 * f; q.position.set(x, 0.45, z); q.scale.setScalar(Math.max(0.01, Math.min(1, f * 14, (1 - f) * 14))); done.visible = x > 0; raw.visible = x <= 0 }) }
  },
  // Results: fifteen systems around one record
  record(g) {
    cyl(g, 2.75, 0.14, M.black, 0, 0.07, 0); ring(g, 2.72, 0.022, M.glow, 0, 0.14, 0); cyl(g, 0.95, 0.2, M.dark, 0, 0.24, 0)
    const disks = Array.from({ length: 4 }, (_, i) => { const m = lamp(0.5); cyl(g, 0.72, 0.4, M.ember, 0, 0.56 + i * 0.47, 0); cyl(g, 0.69, 0.07, m, 0, 0.795 + i * 0.47, 0); return m }); cyl(g, 0.72, 0.05, M.shell, 0, 2.26, 0)
    const runs = Array.from({ length: 15 }, (_, i) => { const a = (i / 15) * TAU + 0.1, far = 2.18, x = Math.cos(a) * far, z = Math.sin(a) * far, h = 0.5 + 0.17 * ((i * 7) % 4), q = group(g, x, 0.14, z); q.rotation.y = -a; const mt = [M.silver, M.dark, M.shell][i % 3]; if (i % 3 === 1) cyl(q, 0.24, h, mt, 0, h / 2, 0); else box(q, 0.4, h, 0.46, mt, 0, h / 2, 0, 0.04); const line = group(g, Math.cos(a) * 1.4, 0.17, Math.sin(a) * 1.4); line.rotation.y = -a; box(line, 0.95, 0.03, 0.05, M.silver, 0, 0, 0, 0.01); const d = ball(g, 0.075, M.glow, 0, 0, 0); return { a, d, i } })
    return (t) => { disks.forEach((m, i) => { m.emissiveIntensity = 0.45 + 0.55 * bump(t, i / 4, 0.24) }); runs.forEach(({ a, d, i }) => { const f = (t + i * 0.4) % 1, r = 1.88 - 0.95 * f; d.position.set(Math.cos(a) * r, 0.24, Math.sin(a) * r); d.scale.setScalar(Math.max(0.01, Math.min(1, f * 7, (1 - f) * 7))) }) }
  },
  // Pricing, Platform: KOGO is the base, and each stage docks onto it
  dock(g) {
    box(g, 5, 0.16, 4.2, M.black, 0, 0.08, 0, 0.05); box(g, 4.5, 0.62, 3.7, M.dark, 0, 0.55, 0, 0.1); box(g, 4.54, 0.05, 3.74, M.glow, 0, 0.27, 0, 0.02); word(g, 'KOGO OS', 1.9, 0.44, M.dark, 0, 0.57, 1.858, 104)
    const bays = [[-1.08, -0.88], [1.08, -0.88], [-1.08, 0.88], [1.08, 0.88]].map(([x, z], i) => { const m = lamp(0.4); box(g, 1.86, 0.04, 1.5, m, x, 0.87, z, 0.02); const q = group(g, x, 0.9, z); box(q, 1.72, 0.2, 1.36, i === 3 ? M.ember : M.silver, 0, 0.12, 0, 0.06); return { q, m, i } })
    const [mods, apps, people, own] = bays.map((b) => b.q)
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) box(mods, 0.42, 0.3 + 0.24 * ((i + j * 2) % 3), 0.46, (i + j) % 3 === 1 ? M.ember : (i + j) % 2 ? M.dark : M.shell, -0.5 + i * 0.5, 0.22 + (0.3 + 0.24 * ((i + j * 2) % 3)) / 2, -0.28 + j * 0.56, 0.05)
    box(apps, 1.4, 1.0, 0.09, M.black, 0, 0.78, -0.2, 0.05); box(apps, 1.4, 0.14, 0.1, M.shell, 0, 1.23, -0.195, 0.03); for (let i = 0; i < 4; i++) box(apps, 0.2, 0.22 + 0.14 * [1, 3, 2, 4][i], 0.05, i === 3 ? M.glow : M.silver, -0.45 + i * 0.3, 0.36 + (0.22 + 0.14 * [1, 3, 2, 4][i]) / 2, -0.13, 0.02)
    for (const [x, z, hot] of [[-0.5, 0.05], [0, -0.22, 1], [0.5, 0.05]]) { pill(people, 0.19, 0.24, hot ? M.ember : M.shell, x, 0.5, z); ball(people, 0.18, hot ? M.ember : M.shell, x, 0.98, z) }
    const gem = group(own, 0, 0.72, 0); for (let i = 0; i < 8; i++) box(gem, 0.38, 0.38, 0.38, i % 3 === 0 ? M.ember : i % 3 === 1 ? M.shell : M.dark, (i & 1 ? 1 : -1) * 0.2, (i & 2 ? 1 : -1) * 0.2, (i & 4 ? 1 : -1) * 0.2, 0.05)
    const turn = [0, 2, 1, 3]
    return (t) => bays.forEach(({ q, m, i }) => { const b = bump(t, 0.17 + turn[i] * 0.22, 0.13); q.position.y = 0.9 + 0.55 * b; m.emissiveIntensity = 0.35 + 0.65 * b })
  },
}
// distance, look-at height, sideways, camera direction
const VIEW = { data: [12.6, 0.85, 0.05], kogo: [15.2, 0.1, 0], apps: [14, 0.2, 0], agents: [11.2, 1.0, 0, [0, 0.24, 1]], marketing: [12.4, 1.3, 0.1, [0.22, 0.3, 1]], fashion: [11.6, 1.55, 0, [0.3, 0.2, 1]], industrial: [13.2, 1.45, 0, [0.42, 0.42, 1]], construction: [14.6, 1.95, 0, [0.75, 0.42, 1]], secure: [12, 1.3, 0.1, [1, 0.5, 1]], twin: [14.8, 1.6, 0, [1, 0.62, 1]],
  bfsi: [13, 1.35, 0.35, [0.42, 0.28, 1]], healthcare: [14, 1.65, 0, [0.3, 0.24, 1]], defence: [14.4, 1.0, 0, [0.8, 0.62, 1]], government: [15, 1.5, 0, [0.55, 0.3, 1]], fmcg: [13.6, 1.7, 0, [0.5, 0.22, 1]], retail: [14.2, 1.45, 0, [0.5, 0.3, 1]], grow: [13.4, 1.3, 0, [0.35, 0.42, 1]], rollout: [17.4, 0.3, 0], custom: [13, 1.5, 0, [1, 0.62, 1]], cloud: [13.4, 1.45, 0, [0.45, 0.32, 1]], vpc: [13.4, 1.45, 0, [0.45, 0.32, 1]],
  globe: [13, 1.75, 0, [0.4, 0.3, 1]], rocket: [13.6, 1.9, 0, [0.4, 0.3, 1]], idea: [13.2, 1.75, 0, [0.4, 0.3, 1]], desk: [14, 1.1, 0, [0.5, 0.6, 1]], racks: [13.6, 1.65, 0, [0.5, 0.26, 1]], gpu: [13, 1.4, 0, [0.45, 0.28, 1]], train: [13.6, 1.75, 0, [0.4, 0.22, 1]], centre: [14, 1.0, 0, [0.6, 0.6, 1]], arm: [14.4, 1.6, 0, [0.4, 0.28, 1]], suite: [13.4, 1.6, 0, [0.45, 0.26, 1]], headset: [13.6, 1.85, 0, [0.3, 0.22, 1]], plant: [14.6, 1.5, 0, [0.55, 0.42, 1]],
  dock: [14, 0.95, 0, [0.5, 0.5, 1]],
  floor: [15, 1.15, 0, [0.42, 0.42, 1]], parts: [14.4, 1.1, 0, [0.5, 0.36, 1]], record: [14, 1.0, 0, [0.4, 0.46, 1]],
  team: [13, 1.0, 0, [0.3, 0.42, 1]], fit: [12, 1.3, 0, [0.4, 0.28, 1]], door: [13.6, 1.85, 0, [0.6, 0.26, 1]], lock: [12.4, 1.4, 0, [0.45, 0.32, 1]], gap: [13, 1.05, 0, [0.35, 0.34, 1]], layers: [13.6, 1.4, 0, [1, 0.6, 1]], chip: [12.8, 0.45, 0.4, [0.7, 0.75, 1]] }

window.film = async (name, { w, h, frames, samples, fps = 24, at, rate = 1.6e6 }) => {
  seed = 7
  const renderer = new THREE.WebGLRenderer({ preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(w, h); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.45; renderer.autoClear = false
  document.body.replaceChildren(renderer.domElement)
  const scene = new THREE.Scene(), g = new THREE.Group(); scene.add(g); const update = SCENES[name](g)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), std(0x0b0b0c, 0, 0.6)); floor.rotation.x = -Math.PI / 2; scene.add(floor)
  const env = new GradientEquirectTexture(16); env.topColor.set(0x3a3a40); env.bottomColor.set(0x050506); env.update(); scene.environment = env; scene.environmentIntensity = 1.5; scene.background = new THREE.Color(0x0b0b0d)
  const [dist, ty, tx, dir = [1, 0.95, 1]] = VIEW[name], front = dir[0] < 0.8
  const area = (c, i, lw, lh, p) => { const l = new THREE.RectAreaLight(c, i, lw, lh); l.position.set(...p); l.lookAt(0, 0.6, 0); scene.add(l) }
  area(0xfff4ec, 9, 5, 5, [-2, 9, -4]); area(0xffffff, 7, 1.6, 8, [7, 4, -6]); area(0xffe9dc, front ? 7 : 3.2, 5, 3, front ? [-3, 9, 7] : [7, 3.5, 8])
  const cam = new THREE.PerspectiveCamera(26, w / h, 0.1, 100); cam.position.copy(new THREE.Vector3(...dir).normalize().multiplyScalar(dist)).add(new THREE.Vector3(tx, ty, 0)); cam.lookAt(tx, ty, 0)
  const pt = new WebGLPathTracer(renderer); Object.assign(pt, { bounces: 4, filterGlossyFactor: 0.6, renderScale: 1, minSamples: 1, fadeDuration: 0, renderDelay: 0, dynamicLowRes: false, renderToCanvas: false, rasterizeScene: false }); pt.tiles.set(1, 1)
  const quad = new FullScreenQuad(new DenoiseMaterial({ sigma: 2.2, kSigma: 1, threshold: 0.055 })), px = new Uint8Array(4), gl = renderer.getContext()
  const still = async (t) => { update(t); scene.updateMatrixWorld(true); cam.updateMatrixWorld(); pt.setScene(scene, cam); for (let i = 0; pt.samples < samples && i < 20000; i++) { const n = pt.samples; pt.renderSample(); if (pt.samples === n) await new Promise((r) => setTimeout(r, 5)); else if (i % 4 === 3) gl.readPixels(0, 0, 1, 1, 6408, 5121, px) } quad.material.map = pt.target.texture; renderer.setRenderTarget(null); renderer.clear(); quad.render(renderer); gl.readPixels(0, 0, 1, 1, 6408, 5121, px); await new Promise((r) => setTimeout(r, 0)) }
  const t0 = performance.now(), png = () => renderer.domElement.toDataURL('image/png')
  await still(at ?? 0); const poster = png(); if (!frames) { const ms = performance.now() - t0; renderer.dispose(); renderer.forceContextLoss(); return { poster, ms: Math.round(ms) } }
  const target = new ArrayBufferTarget(), mux = new Muxer({ target, video: { codec: 'avc', width: w, height: h, frameRate: fps }, fastStart: 'in-memory' })
  let bad = null; const enc = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: (e) => { bad = String(e) } })
  enc.configure({ codec: 'avc1.640028', width: w, height: h, bitrate: rate, framerate: fps, latencyMode: 'quality' })
  for (let i = 0; i < frames; i++) { await still(i / frames); const f = new VideoFrame(renderer.domElement, { timestamp: (i * 1e6) / fps, duration: 1e6 / fps }); enc.encode(f, { keyFrame: i === 0 }); f.close(); if (bad) throw new Error(bad) }
  await enc.flush(); mux.finalize()
  const u = new Uint8Array(target.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768))
  renderer.dispose(); renderer.forceContextLoss()
  return { poster, mp4: btoa(s), ms: Math.round(performance.now() - t0) }
}
window.ready = true
