/* Sculptures in grain. A shape is a small scene of solids; its surfaces are
   sampled into points, lit by a pale key light and an ember light from behind,
   with real shadows, and the hidden side left out. The brighter a surface, the
   more grains it gets, the way a stipple drawing works. Built once per shape
   (in a worker), then drawn and moved on the graphics card (grain.js).
   Space: x right, y up, z away from the viewer. */
const TAU = Math.PI * 2
const { sin, cos, abs, min, max, sqrt, floor, hypot, PI } = Math
const clamp = (v) => max(0, min(1, v))
const hash = (a, b = 0) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s) }

/* How each shape is seen: turn, tilt, and half its width and height, which is
   what gets fitted into the box the page leaves for it. `row`: three objects side by side. */
export const VIEW = {
  dust: { yaw: 0, tilt: 0, hw: 0, hh: 0.8 },
  city: { yaw: 0.42, tilt: 0.17, hw: 0, hh: 0.8, oy: 0.56 },
  building: { yaw: 0.6, tilt: 0.3, hw: 0.95, hh: 0.86, oy: 0.52 },
  gates: { yaw: 0.5, tilt: 0.34, hw: 1.42, hh: 0.96, oy: 0.52 },
  grid: { yaw: 0.78, tilt: 0.42, hw: 0, hh: 0.62, oy: 0.1 },
  log: { yaw: -0.5, tilt: 0.16, hw: 1.0, hh: 0.86, oy: 0 },
  moves: { yaw: 0.5, tilt: 0.42, hw: 0.74, hh: 0.7, oy: 0.32, row: true },
  works: { yaw: 0.2, tilt: 0.17, hw: 1.14, hh: 1.02, oy: 0.9 },
  places: { yaw: 0.5, tilt: 0.24, hw: 0.64, hh: 0.68, oy: 0.4, row: true },
  globe: { yaw: 0, tilt: 0.2, hw: 1.08, hh: 1.08 },
  number: { yaw: -0.2, tilt: 0.06, hw: 1.08, hh: 0.52 },
  mask: { yaw: 0, tilt: 0, hw: 1.04, hh: 0.1 },
  orbit: { yaw: 0, tilt: 0.32, hw: 1.2, hh: 0.8, oy: 0.28 },
  hall: { yaw: 0.72, tilt: 0.42, hw: 1.12, hh: 0.84, oy: 0.3 },
  bars: { yaw: 0.5, tilt: 0.24, hw: 1.08, hh: 0.82, oy: 0.5 },
  suite: { yaw: 0.5, tilt: 0.34, hw: 1.14, hh: 0.8, oy: 0.36 },
  cloth: { yaw: 0.25, tilt: 0.2, hw: 1.25, hh: 0.8 },
  signal: { yaw: 0.35, tilt: 0.3, hw: 1.1, hh: 0.9, oy: 0.1 },
  gears: { yaw: -0.42, tilt: 0.16, hw: 1.02, hh: 0.78 },
  shield: { yaw: 0.35, tilt: 0.06, hw: 0.8, hh: 0.98 },
  twin: { yaw: 0.45, tilt: 0.3, hw: 1.2, hh: 0.72, oy: 0.36 },
  links: { yaw: 0.2, tilt: 0.12, hw: 1.12, hh: 0.62 },
  steps: { yaw: 0.6, tilt: 0.28, hw: 1.08, hh: 0.84, oy: 0.44 },
  ground: { yaw: 0.35, tilt: 0.36, hw: 0, hh: 0.56, oy: 0.12 },
  people: { yaw: 0.18, tilt: 0.12, hw: 1.16, hh: 0.72, oy: 0.52 },
  talk: { yaw: 0.35, tilt: 0.1, hw: 1.05, hh: 0.8 },
  bridge: { yaw: 0.24, tilt: 0.15, hw: 0, hh: 0.62, oy: 0.37 },
  stack: { yaw: 0.72, tilt: 0.3, hw: 0.98, hh: 1.52, oy: 1.24 },
  shelf: { yaw: 0.65, tilt: 0.34, hw: 1.05, hh: 0.8, oy: 0.36 },
}
VIEW.cityLit = VIEW.city
/* 'moves:0' is the first of the three objects in 'moves', on its own */
export const viewOf = (name) => { const [base, part] = name.split(':'); return part ? { ...VIEW[base], row: false } : VIEW[base] }

export const FAR = 3.6 // the viewer's distance
export const STRIDE = 13 // x y z, normal xyz, ember (0 or 1) plus tone, size, column, move xyzw

/* What a grain does over time (first number of `move`; none: it stays) */
const SPIN = 1 // about an upright axis: x, z, speed
const FLOW = 2 // along the vector kept in the normal: speed, phase, rise
const BOB = 3 // up and down: height, phase, speed
const WHEEL = 4 // about an axis towards the viewer: x, y, speed
const RIPPLE = 5 // rings out from the middle: height, tightness, speed
const PULSE = 6 // light running past: phase, speed, how much stays on
const DRIFT = 7 // dust: distance, phase, speed
const CLOTH = 9 // height, tightness, speed

const KEY = [-0.52, 0.72, -0.46]
const WARM = [0.86, 0.12, 0.3]

function rng(seed) {
  let s = seed
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 }
}

function studio(r) {
  const surfaces = []
  const solids = []
  const add = (area, at, o = {}) => { surfaces.push({ area: area * (o.k ?? 1), at, o }) }
  const block = (o, s) => { if (!o.move && o.blocks !== false) solids.push({ ...s, y: s.y + (o.lift || 0), col: o.col ?? 0 }) }
  const api = {
    /* x, z the middle; y the foot */
    box(x, y, z, w, h, d, o = {}) {
      const yaw = o.yaw || 0, c = cos(yaw), s = sin(yaw)
      const put = (lx, ly, lz, nx, ny, nz, f, a, b) => ({ x: x + lx * c + lz * s, y: y + ly, z: z - lx * s + lz * c, nx: nx * c + nz * s, ny, nz: -nx * s + nz * c, f, a, b })
      block(o, { t: 0, x, y: y + h / 2, z, w: w / 2, h: h / 2, d: d / 2, c, s })
      const A = [w * h, w * h, d * h, d * h, w * d]
      const all = A.reduce((m, v) => m + v)
      add(all, () => {
        let p = r() * all, f = 0
        while (f < 4 && p > A[f]) p -= A[f++]
        const a = r(), b = r()
        if (f < 2) return put((a - 0.5) * w, b * h, (f ? 0.5 : -0.5) * d, 0, 0, f ? 1 : -1, f, a, b)
        if (f < 4) return put((f === 3 ? 0.5 : -0.5) * w, b * h, (a - 0.5) * d, f === 3 ? 1 : -1, 0, 0, f, a, b)
        return put((a - 0.5) * w, h, (b - 0.5) * d, 0, 1, 0, 4, a, b)
      }, o)
      if (o.edge !== 0) { // a bright line where two faces meet
        const L = w * 2 + d * 2 + h * 4
        add(L * 0.022 * (o.edge ?? 1), () => {
          let p = r() * L
          const j = () => (r() - 0.5) * 0.004
          if (p < w * 2) return put((r() - 0.5) * w, h + j(), (p < w ? -0.5 : 0.5) * d, 0, 0.7, p < w ? -0.7 : 0.7, 9, 0, 0)
          p -= w * 2
          if (p < d * 2) return put((p < d ? -0.5 : 0.5) * w, h + j(), (r() - 0.5) * d, p < d ? -0.7 : 0.7, 0.7, 0, 9, 0, 0)
          p -= d * 2
          const i = floor(p / h), sx = i % 2 ? 1 : -1, sz = i > 1 ? 1 : -1
          return put(sx * w / 2 + j(), r() * h, sz * d / 2, sx * 0.7, 0, sz * 0.7, 9, 0, 0)
        }, { ...o, k: 1, paint: undefined, lum: (o.lum ?? 1) * 1.5 })
      }
    },
    /* an ellipsoid */
    ball(x, y, z, q, o = {}) {
      const [rx, ry, rz] = Array.isArray(q) ? q : [q, q, q]
      block(o, { t: 1, x, y, z, w: rx, h: ry, d: rz })
      add(4 * PI * ((rx * ry + ry * rz + rx * rz) / 3), () => {
        const v = r() * 2 - 1, th = r() * TAU, m = sqrt(1 - v * v)
        const n = [cos(th) * m, v, sin(th) * m]
        const g = [n[0] / rx, n[1] / ry, n[2] / rz], l = hypot(...g)
        return { x: x + n[0] * rx, y: y + n[1] * ry, z: z + n[2] * rz, nx: g[0] / l, ny: g[1] / l, nz: g[2] / l, f: 0, a: th / TAU, b: v }
      }, o)
    },
    /* an upright cylinder, open below */
    drum(x, y, z, q, h, o = {}) {
      block(o, { t: 2, x, y, z, w: q, h })
      const side = TAU * q * h, top = PI * q * q
      add(side + top, () => {
        const th = r() * TAU
        if (r() * (side + top) < side) return { x: x + cos(th) * q, y: y + r() * h, z: z + sin(th) * q, nx: cos(th), ny: 0, nz: sin(th), f: 0, a: th / TAU, b: 0 }
        const m = sqrt(r()) * q
        return { x: x + cos(th) * m, y: y + h, z: z + sin(th) * m, nx: 0, ny: 1, nz: 0, f: 4, a: th / TAU, b: m / q }
      }, o)
      add(TAU * q * 0.02, () => { const th = r() * TAU; return { x: x + cos(th) * q, y: y + h, z: z + sin(th) * q, nx: cos(th) * 0.7, ny: 0.7, nz: sin(th) * 0.7, f: 9, a: th / TAU, b: 0 } }, { ...o, paint: undefined, k: o.edge ?? 1, lum: 1.4 })
    },
    /* a torus; `flat`: lying down */
    ring(x, y, z, R, q, o = {}) {
      const lean = o.lean ?? (o.flat ? 0 : PI / 2), c = cos(lean), s = sin(lean)
      add(TAU * TAU * R * q, () => {
        const th = r() * TAU, u = r() * TAU
        const px = cos(th) * (R + cos(u) * q), py = sin(u) * q, pz = sin(th) * (R + cos(u) * q)
        const nx = cos(th) * cos(u), ny = sin(u), nz = sin(th) * cos(u)
        return { x: x + px, y: y + py * c + pz * s, z: z - py * s + pz * c, nx, ny: ny * c + nz * s, nz: -ny * s + nz * c, f: 0, a: th / TAU, b: u / TAU }
      }, o)
    },
    /* any surface p(u, v), its normal worked out */
    skin(area, p, o = {}) {
      add(area, () => {
        const a = r(), b = r(), e = 0.002
        const m = p(a, b), u = p(a + e, b), v = p(a, b + e)
        const A = [u[0] - m[0], u[1] - m[1], u[2] - m[2]], B = [v[0] - m[0], v[1] - m[1], v[2] - m[2]]
        const n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]
        const l = (hypot(...n) || 1) * (o.flip ? -1 : 1)
        return { x: m[0], y: m[1], z: m[2], nx: n[0] / l, ny: n[1] / l, nz: n[2] / l, f: 0, a, b }
      }, o)
    },
    /* a glowing line along p(f), f 0 to 1; light runs along it when `run` is set */
    line(len, p, o = {}) {
      add(len * 0.02, () => {
        const f = r(), m = p(f), j = o.thick ?? 0.004
        return { x: m[0] + (r() - 0.5) * j, y: m[1] + (r() - 0.5) * j, z: m[2] + (r() - 0.5) * j, nx: 0, ny: 0, nz: 0, f: 0, a: f, b: 0, move: o.run ? [PULSE, f * (o.waves ?? 1) + (o.phase ?? 0), o.run, o.rest ?? 0.25] : undefined }
      }, { free: true, lum: 1, ember: 1, ...o })
    },
    seg(a, b, o) { api.line(hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), (f) => a.map((v, i) => v + (b[i] - v) * f), o) },
    /* grains travelling from a to b */
    flow(a, b, o = {}) {
      const d = b.map((v, i) => v - a[i]), j = o.thick ?? 0.012
      add((o.k ?? 1) * hypot(...d) * 0.02, () => ({ x: a[0] + (r() - 0.5) * j, y: a[1] + (r() - 0.5) * j, z: a[2] + (r() - 0.5) * j, nx: d[0], ny: d[1], nz: d[2], f: 0, a: 0, b: 0, move: [FLOW, (o.speed ?? 0.12) * (0.7 + r() * 0.6), r(), o.rise ?? 0] }), { free: true, lum: 1, ember: 1, size: 1.5, ...o, k: 1 })
    },
    block(x, y, z, w, h, d, o) { block(o, { t: 1, x, y, z, w, h, d }) },
    raw(area, at, o = {}) { add(area, at, { free: true, lum: 1, ...o }) },
  }
  return { api, surfaces, solids }
}

/* Does the ray from p along d (unit) meet a solid within `far`? */
function hits(solids, px, py, pz, dx, dy, dz, far) {
  for (const s of solids) {
    let ox = px - s.x, oy = py - s.y, oz = pz - s.z, ex = dx, ez = dz
    if (s.t === 0) {
      if (s.s) {
        const tx = ox * s.c - oz * s.s; oz = ox * s.s + oz * s.c; ox = tx
        const te = ex * s.c - ez * s.s; ez = ex * s.s + ez * s.c; ex = te
      }
      const ix = 1 / (ex || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (ez || 1e-9)
      const kx = abs(ix) * s.w, ky = abs(iy) * s.h, kz = abs(iz) * s.d
      const mx = -ox * ix, my = -oy * iy, mz = -oz * iz
      const near = max(mx - kx, my - ky, mz - kz), end = min(mx + kx, my + ky, mz + kz)
      if (near < end && near > 0.004 && near < far) return true
    } else if (s.t === 1) {
      const ax = ox / s.w, ay = oy / s.h, az = oz / s.d, bx = ex / s.w, by = dy / s.h, bz = ez / s.d
      const A = bx * bx + by * by + bz * bz, B = ax * bx + ay * by + az * bz, C = ax * ax + ay * ay + az * az - 1
      const D = B * B - A * C
      if (D > 0) { const t = (-B - sqrt(D)) / A; if (t > 0.006 && t < far) return true }
    } else {
      const A = ex * ex + ez * ez, B = ox * ex + oz * ez, C = ox * ox + oz * oz - s.w * s.w, D = B * B - A * C
      if (D > 0 && A > 1e-9) { const t = (-B - sqrt(D)) / A, y = oy + dy * t; if (t > 0.006 && t < far && y > 0 && y < s.h) return true }
      if (dy) { const t = (s.h - oy) / dy, x = ox + ex * t, z = oz + ez * t; if (t > 0.006 && t < far && x * x + z * z < s.w * s.w) return true }
    }
  }
  return false
}

/* CommandCore, from the product photo: the diagonal seam, the slanted grille, the badge */
const seam = (u) => 0.3 + 0.46 * u
function core(s, x, z, h, o = {}) {
  s.box(x, 0.02, z, h * 0.5, h, h * 0.66, {
    ...o,
    paint: (q) => {
      if (q.f !== 0) return { l: 0.72 }
      const under = seam(q.a) - q.b
      if (abs(under) < 0.007) return { l: 3, e: 1, s: 1.4 }
      if (q.a > 0.2 && q.a < 0.62 && abs(q.b - 0.785) < 0.011) return { l: 3, e: 1, s: 1.4 }
      if (q.a > 0.25 && q.a < 0.78 && under > 0.05 && under < 0.4) return { l: under / 0.034 % 1 < 0.45 ? 1.5 : 0.12 }
      if (q.a > 0.17 && q.a < 0.87 && q.b > 0.75 && q.b < 0.95) return { l: 1 }
      return { l: 0.42 }
    },
  })
}
const floorOf = (s, R, o = {}) => s.skin(R * R * 1.6, (u, v) => { const m = sqrt(v) * R; return [cos(u * TAU) * m, 0, sin(u * TAU) * m] }, { flip: true, paint: (q) => ({ l: (o.l ?? 0.3) * (1 - q.b) }), ...o })
const PUFFS = [[-0.36, 0.09, 0, 0.17], [-0.14, 0.2, 0.03, 0.24], [0.15, 0.16, 0, 0.21], [0.37, 0.07, 0, 0.15], [0.0, 0.06, -0.14, 0.18], [-0.24, 0.04, -0.1, 0.14], [0.24, 0.04, -0.1, 0.14]]
function cloud(s, y, k, o = {}) {
  PUFFS.forEach(([x, py, z, q], i) => s.ball(x * k, y + py * k, z * k, q * k, {
    ...o, blocks: true, keep: (p) => p.y > y && PUFFS.every(([a, b, c, m], j) => j === i || hypot(p.x - a * k, p.y - y - b * k, p.z - c * k) > m * k * 0.99),
  }))
}
function person(s, x, z, k, o = {}) {
  s.ball(x, k * 0.8, z, [k * 0.145, k * 0.18, k * 0.155], o)
  s.drum(x, k * 0.5, z, k * 0.075, k * 0.16, { ...o, edge: 0 })
  s.skin(k * k * 0.8, (u, v) => { // shoulders falling away from the neck
    const a = u * TAU, m = v < 0.72 ? 1 - 0.06 * (v / 0.72) ** 2 : 0.94 * sqrt(max(0, 1 - ((v - 0.72) / 0.28) ** 2)) * 0.8 + 0.94 * 0.2 * (1 - (v - 0.72) / 0.28)
    return [x + cos(a) * k * 0.33 * m, k * 0.58 * v, z + sin(a) * k * 0.17 * m]
  }, { ...o, both: true })
  s.block(x, k * 0.2, z, k * 0.27, k * 0.34, k * 0.14, o)
}

const SHAPES = {
  dust() {},
  city(s, r, lit) {
    const spots = []
    const reach = lit ? 8 : 12 // the home city runs past both edges of a wide, short screen
    for (let i = -reach; i <= reach; i++) for (let j = -3; j <= 4; j++) {
      const n = hash(i * 3.1 + 7, j * 5.7)
      const x = i * 0.4 + (hash(i, j) - 0.5) * 0.08, z = j * 0.42 + (hash(j, i) - 0.5) * 0.06
      const near = Math.exp(-(x * x * 0.35 + z * z * 0.5))
      const h = i === 0 && j === 0 ? 1.12 : 0.1 + n * 0.3 + near * (0.18 + n * 0.5)
      spots.push([x, z, 0.14 + hash(i + 2, j) * 0.12, 0.14 + hash(i, j + 9) * 0.12, j < -1 ? min(h, 0.2 + n * 0.12) : h])
    }
    spots.forEach(([x, z, w, d, h], i) => {
      const paint = (q) => {
        if (q.f === 4) return { l: 0.5 }
        const wide = q.f < 2 ? w : d
        const cols = max(3, Math.round(wide / 0.036)), rows = max(3, Math.round(h / 0.042))
        const c = q.a * cols, v = q.b * rows
        const on = c % 1 > 0.22 && c % 1 < 0.8 && v % 1 > 0.25 && v % 1 < 0.78
        if (!on) return { l: 0.2 }
        const id = hash(floor(c) + i * 17, floor(v) + q.f * 31)
        return id < (lit ? 0.86 : 0.34) ? { l: 2.6, e: 1, s: 1.15, m: id < 0.09 ? [PULSE, id * 90, 0.09, 0.1] : null } : { l: 0.5 }
      }
      s.box(x, 0, z, w, h, d, { paint, edge: 0.8 })
      if (h > 0.62) {
        s.box(x, h, z, w * 0.6, h * 0.07, d * 0.6, { edge: 0.8 })
        s.seg([x, h * 1.07, z], [x, h * 1.07 + 0.16, z], { k: 1.6, run: 0.3, rest: 0.5 })
      }
    })
    s.skin(9, (u, v) => [(u - 0.5) * reach * 0.925, 0, (v - 0.45) * 4], { flip: true, paint: (q) => ({ l: 0.3 * clamp(1.5 - abs(q.x) / (reach * 0.325)), e: 0.35 }) })
    for (let j = -2; j <= 3; j++) for (const w of [-1, 1]) {
      const z = (j + 0.5) * 0.42 + w * 0.018
      s.flow([-w * reach * 0.425, 0.012, z], [w * reach * 0.425, 0.012, z], { k: 0.5, speed: 0.03, size: 1.15, thick: 0.008, ember: w > 0 ? 1 : 0.15 })
    }
  },
  cityLit(s, r) { SHAPES.city(s, r, true) },
  // Your building, opened: the machine inside, the data going round and staying in
  building(s) {
    floorOf(s, 1.15, { l: 0.5 })
    s.box(0, 0, 0, 1.3, 0.05, 1.3, {})
    core(s, 0, 0.05, 0.62)
    const H = [0.05, 0.38, 0.71, 1.04]
    for (const y of H) for (let i = 0; i < 4; i++) {
      const c = [[-0.62, -0.62], [0.62, -0.62], [0.62, 0.62], [-0.62, 0.62]], a = c[i], b = c[(i + 1) % 4]
      s.seg([a[0], y, a[1]], [b[0], y, b[1]], { ember: y === H[3] ? 1 : 0.1, k: 2.4, thick: 0.008 })
    }
    for (const x of [-0.62, 0.62]) for (const z of [-0.62, 0.62]) s.seg([x, 0.05, z], [x, 1.04, z], { ember: 0.1, k: 2.4, thick: 0.008 })
    for (const side of [0, 1]) for (let c = 0; c < 4; c++) for (let f = 0; f < 3; f++) { // glass on the two far walls
      const u = -0.465 + c * 0.31, y = 0.1 + f * 0.33
      s.skin(0.055, (a, b) => (side ? [0.62, y + b * 0.23, u + (a - 0.5) * 0.2] : [u + (a - 0.5) * 0.2, y + b * 0.23, 0.62]), { blocks: false, free: true, lum: 0.62, ember: 0.12 })
    }
    for (let i = 0; i < 5; i++) s.line(2.6, (f) => { const q = f * TAU; return [cos(q) * 0.45, 0.16 + i * 0.17, sin(q) * 0.45] }, { run: 0.16, waves: 2, phase: i * 0.31, rest: 0.05, k: 1.6 })
  },
  // From the demo stage to production: a crowd at the start, three gates, and the one that gets through
  gates(s) {
    const cube = (x, y, z, q, o) => s.box(x, y, z, q, q, q, { edge: 1.4, ...o })
    const WIDE = 0.5, DEEP = 0.86, SHIFT = -0.06
    const at = (x) => x + SHIFT
    s.drum(at(-0.96), 0, 0, 0.48, 0.09, { edge: 2.2, lum: 0.75 })
    for (const [x, z] of [[-1.28, -0.2], [-1.02, -0.3], [-0.76, -0.2], [-1.2, 0.08], [-0.9, 0.02], [-1.06, 0.32], [-0.76, 0.24]]) cube(at(x + 0.06), 0.09, z, 0.15, { lum: 1.05 })
    for (let i = 0; i < 3; i++) {
      const x0 = at(-0.44 + i * WIDE), y = 0.18 + i * 0.17, last = i === 2, long = last ? 1.06 : WIDE
      s.box(x0 + long / 2, 0, 0, long, y, DEEP, { edge: 1.3, ember: last ? 0.55 : 0, paint: (q) => ({ l: q.f === 4 ? 0.62 : 0.4 }) })
      for (const z of [-0.36, 0.36]) s.box(x0 + 0.06, y, z, 0.07, 0.6, 0.07, { edge: 1.6, lum: 1.25 })
      s.box(x0 + 0.06, y + 0.6, 0, 0.09, 0.08, 0.86, { edge: 1.6, ember: 0.95, lum: 1.5 })
    }
    for (const [x, y, z] of [[-0.12, 0.18, -0.24], [-0.12, 0.18, 0.2], [0.38, 0.35, -0.24]]) cube(at(x), y, z, 0.17, { lum: 1.5 }) // stopped at the next question
    cube(at(1.28), 0.52, -0.08, 0.34, { ember: 1, lum: 1.9, edge: 2.4 })
    s.ring(at(1.28), 0.53, -0.08, 0.32, 0.008, { flat: true, blocks: false, ember: 1, paint: (q) => ({ l: 2.2, e: 1, m: [PULSE, q.a * 2, 0.3, 0.4] }) })
    const way = [[-0.9, 0.11], [-0.44, 0.11], [-0.44, 0.2], [0.06, 0.2], [0.06, 0.37], [0.56, 0.37], [0.56, 0.54], [1.1, 0.54]].map(([x, y]) => [at(x), y])
    way.slice(1).forEach((b, i) => {
      const p = way[i]
      s.seg([p[0], p[1], 0], [b[0], b[1], 0], { ember: 1, k: 2.6, thick: 0.012, lum: 1.5, run: 0.3, rest: 0.45, waves: 1, phase: i * 0.3 })
    })
  },
  grid(s) { s.skin(9, (u, v) => { const x = (u - 0.5) * 4.6, z = (v - 0.5) * 4.6; return [x, 0, z] }, { flip: true, snap: 0.05, paint: (q) => ({ l: 1.1 * clamp(1.4 - hypot(q.x, q.z) / 2), e: hypot(q.x, q.z) < 0.7 ? 0.7 : 0.18, m: [RIPPLE, 0.085, 5.4, 1.4] }) }) },
  // Pages of an audit log, one behind the other
  log(s, _r) {
    for (let i = 0; i < 5; i++) {
      const z = i * 0.34 - 0.6, y = -0.62 + i * 0.06
      s.box(i * 0.05, y, z, 1.25, 1.2, 0.03, {
        paint: (q) => {
          if (q.f !== 0) return { l: 0.8 }
          const row = floor((1 - q.b) * 13), v = ((1 - q.b) * 13) % 1
          if (row < 1 || row > 11 || v < 0.34 || v > 0.7 || q.a < 0.08) return { l: 0.13 }
          const end = 0.42 + hash(row, i) * 0.48
          if (q.a < 0.13) return { l: 2.4, e: 1, s: 1.2 }
          return q.a < end && hash(floor(q.a * 16), row + i * 9) > 0.18 ? { l: 1.7, e: row % 4 === 1 ? 1 : 0, m: i ? null : [PULSE, row * 0.09 + q.a * 0.08, 0.16, 0.5] } : { l: 0.13 }
        },
      })
    }
  },
  // Map: ground with its peaks found. Build: blocks going together. Run: a loop that keeps turning.
  // Agents around one operating system, work moving along the links
  moves(s) {
    /* Map: a client's process, step by step, with the route worth transforming lit */
    const M = { col: -1 }, card = (x, y, hot) => {
      s.box(x, y - 0.085, 0, 0.27, 0.17, 0.09, { ...M, ember: hot ? 0.95 : 0, lum: hot ? 1.5 : 1.05 })
      for (const k of [0.028, -0.028]) s.seg([x - 0.085, y + k, -0.055], [x + (k > 0 ? 0.08 : 0.02), y + k, -0.055], { ...M, ember: 0, lum: 2.4, k: 3, thick: 0.012 })
    }
    const wire = (hot, ...p) => p.slice(1).forEach((b, i) => s.seg([...p[i], 0], [...b, 0], hot ? { ...M, ember: 1, lum: 2.6, k: 5, thick: 0.02, run: 0.3, phase: i * 0.4, rest: 0.45 } : { ...M, ember: 0, lum: 1.1, k: 2, thick: 0.009 }))
    const [L, C, R] = [-0.44, 0, 0.44], [T, H, B] = [0.8, 0.43, 0.06]
    card(L, T, true); card(C, T, false); card(R, T, false)
    card(L, H, false); card(R, H, true)
    card(L, B, false); card(C, B, false); card(R, B, true)
    s.ball(C, H, 0, 0.105, { ...M, ember: 1, lum: 2 }) // where the work forks
    wire(false, [L + 0.135, T], [C - 0.135, T]); wire(false, [C + 0.135, T], [R - 0.135, T]); wire(false, [R, T - 0.085], [R, H + 0.085])
    wire(false, [L, H - 0.085], [L, B + 0.085]); wire(false, [L + 0.135, B], [C - 0.135, B]); wire(false, [C, H - 0.1], [C, B + 0.085]); wire(false, [L + 0.135, H], [C - 0.1, H])
    wire(true, [L, T - 0.085], [L, 0.615], [C, 0.615], [C, H + 0.1]); wire(true, [C + 0.1, H], [R - 0.135, H]); wire(true, [R, H - 0.085], [R, B + 0.085])
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) {
      if (k === 2 && (i + j) % 2) continue
      const hot = (i + j * 2 + k) % 4 === 0
      s.box((i - 1) * 0.29, k * 0.29 + (k === 2 ? 0.07 : 0), (j - 1) * 0.29, 0.25, 0.25, 0.25, { col: 0, ember: hot ? 0.9 : 0, lum: 1.1, ...(k === 2 ? { move: [BOB, 0.05, (i + j) * 0.9, 1.1], blocks: false } : {}) })
    }
    core(s, 0, 0, 0.44, { col: 1 })
    s.ring(0, 0.3, 0, 0.56, 0.045, { col: 1, flat: true, paint: (q) => ({ l: 1.5, e: 0.75, m: [PULSE, q.a * 3, 0.32, 0.3] }) })
    s.ring(0, 0.3, 0, 0.44, 0.008, { col: 1, flat: true, lum: 1.6 })
    s.drum(0, -0.04, 0, 0.62, 0.05, { col: 1, lum: 0.6 })
  },
  // Infrastructure becomes work: racks feed KOGO OS, and finished work leaves it
  works(s) {
    s.box(0, -0.05, 0, 1.9, 0.05, 0.74, { lum: 0.5, edge: 2 })
    const racks = [-0.72, -0.36, 0, 0.36, 0.72]
    racks.forEach((x, i) => {
      s.box(x, 0, 0, 0.27, 0.56, 0.44, {
        edge: 1.5,
        paint: (q) => {
          if (q.f !== 0) return { l: 0.6 }
          const n = q.b * 9, row = floor(n), v = n % 1
          if (v < 0.2 || q.a < 0.08 || q.a > 0.92) return { l: 0.12 }
          if (q.a > 0.76) return { l: v > 0.4 && v < 0.75 ? 2.6 : 0.2, e: 1, m: [PULSE, hash(row, i), 0.35, 0.35] }
          return { l: 1.75 }
        },
      })
      s.line(0.6, (f) => { const e = f * f * (3 - 2 * f); return [x * (1 - e * 0.86), 0.57 + f * 0.24, 0] }, { run: 0.45, phase: i * 0.17, rest: 0.3, k: 4, thick: 0.012, lum: 1.6 })
    })
    // KOGO OS: the core everything passes through
    s.box(0, 0.8, 0, 0.66, 0.04, 0.54, { lum: 1.1, edge: 3 })
    s.box(0, 0.84, 0, 0.36, 0.15, 0.3, { ember: 1, lum: 2.4, k: 2, edge: 2 })
    s.ring(0, 0.82, 0, 0.47, 0.008, { flat: true, blocks: false, paint: (q) => ({ l: 2.2, e: 1, m: [PULSE, q.a * 2, 0.35, 0.35] }) })
    const W = 0.46, H = 0.54, FACE = -0.03
    const jobs = [[-0.87, 1.12], [-0.29, 1.27], [0.29, 1.27], [0.87, 1.12]]
    jobs.forEach(([x, y], i) => {
      const move = [BOB, 0.018, i * 1.7, 0.9]
      s.line(0.75, (f) => { const e = f * f * (3 - 2 * f); return [x * e, 0.96 + (y - 0.97) * f ** 1.6, 0] }, { run: 0.45, phase: 0.4 + i * 0.21, rest: 0.3, k: 4, thick: 0.012, lum: 1.6 })
      const face = [
        (a, b) => { // a document, read through
          const n = (0.84 - b) * 7.4, row = floor(n)
          if (b > 0.8 && b < 0.88 && a > 0.12 && a < 0.5) return { l: 2.6, e: 1 }
          return row >= 0 && row < 5 && n % 1 > 0.5 && n % 1 < 0.8 && a > 0.12 && a < [0.86, 0.8, 0.88, 0.72, 0.5][row] ? { l: 2.2 } : null
        },
        (a, b) => { // a report
          const n = (a - 0.12) / 0.19, bar = floor(n)
          if (b > 0.09 && b < 0.115 && a > 0.1 && a < 0.9) return { l: 2 }
          return bar >= 0 && bar < 4 && n % 1 < 0.68 && b > 0.13 && b < [0.36, 0.5, 0.63, 0.86][bar] ? { l: bar === 3 ? 2.6 : 2.3, e: bar === 3 ? 1 : 0 } : null
        },
        (a, b) => { // a plan, days booked
          if (b > 0.82) return { l: 2, e: 1 }
          const n = (a - 0.09) / 0.166, m = (b - 0.08) / 0.175, c = floor(n), d = floor(m)
          if (c < 0 || c > 4 || d < 0 || d > 3 || n % 1 > 0.72 || m % 1 > 0.7) return null
          const on = [2, 6, 7, 13, 16].includes(d * 5 + c)
          return { l: on ? 2.6 : 1.15, e: on ? 1 : 0 }
        },
        (a, b) => { // a question and its answer
          const q1 = a > 0.1 && a < 0.72 && b > 0.58 && b < 0.86, q2 = a > 0.28 && a < 0.9 && b > 0.14 && b < 0.46
          if (q1) return a > 0.18 && a < 0.62 && ((b > 0.65 && b < 0.69) || (b > 0.75 && b < 0.79)) ? { l: 0.1 } : { l: 1.7 }
          return q2 ? (a > 0.36 && a < 0.8 && ((b > 0.23 && b < 0.27) || (b > 0.33 && b < 0.37)) ? { l: 0.1 } : { l: 2.4, e: 1 }) : null
        },
      ][i]
      s.box(x, y, 0, W, H, 0.05, { move, edge: 3, lum: 1.15, paint: (q) => (q.f === 0 && face(q.a, q.b)) || { l: 0.3 } })
      // done: every piece of work leaves with its tick
      const tx = x + W / 2 - 0.035, ty = y + H - 0.01
      s.ring(tx, ty, FACE - 0.04, 0.062, 0.01, { move, blocks: false, ember: 1, lum: 2.4, k: 2 })
      s.seg([tx - 0.03, ty + 0.002, FACE - 0.05], [tx - 0.007, ty - 0.024, FACE - 0.05], { move, ember: 0, lum: 2.6, k: 9, thick: 0.012 })
      s.seg([tx - 0.007, ty - 0.024, FACE - 0.05], [tx + 0.034, ty + 0.027, FACE - 0.05], { move, ember: 0, lum: 2.6, k: 9, thick: 0.012 })
    })
  },
  // A public cloud, a cloud inside its own walls, the machine in your building
  places(s) {
    /* A wide, low cloud with your servers in it. No stem and no disc: with them it read as an explosion. */
    cloud(s, 0.2, 1.24, { col: -1, lum: 1.1 })
    for (const x of [-0.34, 0, 0.34]) s.box(x, 0, -0.36, 0.24, 0.4, 0.2, {
      col: -1, lum: 1.15,
      paint: (q) => (q.f === 0 && q.b % 0.25 > 0.07 && q.b % 0.25 < 0.15 && q.a > 0.14 && q.a < 0.86 ? { l: 3, e: 1, s: 1.3 } : { l: 0.6 }),
    })
    cloud(s, 0.3, 0.78, { col: 0, lum: 1.2 })
    s.box(0, -0.05, 0, 1.04, 0.05, 0.84, { col: 0, lum: 0.7 })
    const w = 0.5, d = 0.4, h = 0.86
    for (const y of [0.02, h]) for (const q of [-1, 1]) { s.seg([-w, y, q * d], [w, y, q * d], { col: 0, k: 3.4, thick: 0.01 }); s.seg([q * w, y, -d], [q * w, y, d], { col: 0, k: 3.4, thick: 0.01 }) }
    for (const x of [-w, w]) for (const z of [-d, d]) s.seg([x, 0, z], [x, h, z], { col: 0, k: 3.4, thick: 0.01 })
    for (let i = 1; i < 12; i++) s.seg([-w + i / 12, 0, d], [-w + i / 12, h, d], { col: 0, k: 0.8, ember: 0.3 })
    core(s, 0, 0, 0.92, { col: 1 })
    s.drum(0, -0.05, 0, 0.56, 0.05, { col: 1, lum: 0.6 })
    s.ring(0, 0.0, 0, 0.56, 0.008, { col: 1, flat: true, ember: 1, lum: 2.4 })
  },
  // The world from where we work, every office on one line home
  globe(s, r, lit, data) {
    const L0 = 1.3
    const dir = (la, lo, k = 1) => [cos(la) * sin(lo - L0) * k, sin(la) * k, -cos(la) * cos(lo - L0) * k]
    const land = data?.land
    s.ball(0, 0, 0, 0.94, {
      paint: (q) => {
        if (!land) return { l: 0.5 }
        const lat = Math.asin(max(-1, min(1, q.y / 0.94))), lon = Math.atan2(q.x, -q.z) + L0
        const v = land.px[min(land.h - 1, floor((0.5 - lat / PI) * land.h)) * land.w + ((floor((lon / TAU + 0.5) * land.w) % land.w) + land.w) % land.w]
        return v ? { l: 2.1 } : { l: 0.13 }
      },
    })
    s.raw(0.55, () => { const a = r() * TAU, m = 0.95 + r() * r() * 0.12; return { x: cos(a) * m, y: sin(a) * m, z: 0.1, nx: 0, ny: 0, nz: 0 } }, { paint: (q) => ({ l: clamp(0.35 + q.x * 0.7), e: 1 }) })
    const rad = PI / 180
    const home = [12.97 * rad, 77.59 * rad]
    s.ball(...dir(...home, 0.95), 0.024, { ember: 1, lum: 9, size: 1.8, blocks: false })
    for (const [la, lo] of [[28.6, 77.2], [17.4, 78.5], [25.2, 55.3], [13.75, 100.5], [40.7, -74]]) {
      const a = dir(...home), b = dir(la * rad, lo * rad)
      const w = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) || 0.01
      const turn = Math.acos(max(-1, min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])))
      s.line(turn * 1.2 + w * 0.1, (f) => { const p = a.map((v, i) => (v * sin((1 - f) * turn) + b[i] * sin(f * turn)) / sin(turn)); const k = 0.95 + sin(f * PI) * min(0.07, turn * 0.26); return p.map((v) => v * k) }, { run: 0.2, rest: 0.35, phase: lo * 0.01, k: 2.6, seen: true })
      s.ball(...b.map((v) => v * 0.95), 0.02, { ember: 1, lum: 9, size: 1.5, blocks: false })
    }
  },
  number(s, r, _lit, data) { letters(s, r, data, 0.13) },
  mask(s, r, lit, data) { letters(s, r, data, 0.05) },
  orbit(s) {
    for (let i = 0; i < 5; i++) {
      const R = 0.66 + i * 0.13
      s.ring(0, 0, 0, R, i % 2 ? 0.004 : 0.012, { flat: true, k: i % 2 ? 2 : 1.4, paint: (q) => ({ l: 1.6, e: i % 2 ? 0.1 : 0.85, m: [PULSE, q.a * (2 + i), 0.12 + i * 0.02, 0.35] }) })
    }
    floorOf(s, 1.25, { l: 0.5, ember: 0.5 })
    for (let i = 0; i < 9; i++) { const a = i * 2.4, R = 0.66 + (i % 5) * 0.13; s.ball(cos(a) * R, 0, sin(a) * R, 0.026, { lum: 3, ember: 1, size: 1.3, move: [SPIN, 0, 0, 0.16 / R] }) }
  },
  // A data hall: racks in rows, work passing down the aisles
  hall(s) {
    s.box(0, -0.05, 0, 2.05, 0.05, 1.75, { lum: 0.45, edge: 2 })
    for (let c = -2; c <= 2; c++) for (let q = -1; q <= 1; q++) {
      const hot = (c + q * 2 + 9) % 4 === 0
      s.box(c * 0.39, 0, q * 0.56, 0.3, 0.68, 0.26, {
        paint: (p) => {
          if (p.f !== 0) return p.f === 4 ? { l: 0.8 } : { l: 0.6 }
          const v = p.b * 9 % 1, id = hash(c * 7 + q * 3, floor(p.b * 9))
          if (v < 0.2) return { l: 0.08 }
          if (p.a > 0.1 && p.a < (hot ? 0.86 : 0.4) && v > 0.45 && v < 0.72) return { l: 2.6, e: 1, s: 1.15, m: [PULSE, id * 5, 0.25 + id * 0.2, 0.3] }
          return { l: 0.62 }
        },
      })
    }
    for (const z of [-0.28, 0.28]) for (const w of [-1, 1]) s.flow([-w * 1.02, 0.01, z + w * 0.03], [w * 1.02, 0.01, z + w * 0.03], { k: 2, speed: 0.1 })
  },
  bars(s) {
    s.box(0, -0.05, 0, 2.1, 0.05, 0.62, { lum: 0.5, edge: 2 })
    for (let i = 0; i < 6; i++) {
      const h = 0.18 + i * i * 0.026 + i * 0.05
      s.box((i - 2.5) * 0.33, 0, 0, 0.23, h, 0.3, { ember: i === 5 ? 0.9 : 0, lum: 1, paint: (q) => ({ l: q.f === 4 ? 1.6 : 0.5 + q.b * 0.8, e: q.f === 4 ? 1 : undefined }) })
    }
    s.line(2.4, (f) => { const i = f * 5; return [(i - 2.5) * 0.33, 0.27 + i * i * 0.026 + i * 0.05, -0.1] }, { run: 0.25, rest: 0.4, k: 2.6 })
    s.ball(0.825, 1.2, -0.1, 0.035, { ember: 1, lum: 5, size: 1.5 })
  },
  suite(s) {
    core(s, 0, 0, 0.84)
    floorOf(s, 1.2, { l: 0.5 })
    s.ring(0, 0, 0, 0.84, 0.008, { flat: true, k: 1.6, paint: (q) => ({ l: 2, e: 1, m: [PULSE, q.a * 3, 0.2, 0.3] }) })
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3, x = cos(a) * 0.84, z = sin(a) * 0.84
      s.box(x, 0, z, 0.27, 0.27, 0.27, { yaw: -a, ember: i % 2 ? 0 : 0.8, lum: 1.1 })
      s.seg([x * 0.82, 0.01, z * 0.82], [x * 0.36, 0.01, z * 0.36], { run: 0.35, phase: i * 0.16, rest: 0.2, k: 2.5 })
    }
  },
  cloth(s) { s.skin(4.4, (u, v) => { const x = (u - 0.5) * 2.4, y = (v - 0.5) * 1.35; return [x, y + 0.06 * sin(x * 3), 0.2 * sin(x * 4.4 + y * 1.6) + 0.1 * sin(x * 9 - y * 3)] }, { flip: true, both: true, paint: (q) => ({ l: ((q.a * 90) % 1 < 0.5 ? 1.5 : 0.5), m: [CLOTH, 0.05, 3.2, 0.9] }) }) },
  signal(s) {
    s.drum(0, 0, 0, 0.1, 0.5, { lum: 1.1 }); s.ball(0, 0.62, 0, 0.12, { ember: 1, lum: 3.2, size: 1.2 }); s.drum(0, -0.05, 0, 0.3, 0.05, { lum: 0.8 })
    for (let i = 0; i < 7; i++) s.ring(0, 0, 0, 0.28 + i * 0.14, 0.007, { flat: true, k: 1.4, paint: () => ({ l: 1.8 - i * 0.18, e: 0.8, m: [PULSE, -i * 0.13, 0.3, 0.12] }) })
    for (let i = 1; i < 5; i++) for (const w of [0, PI]) s.line(0.5 * i * 0.24, (f) => { const a = w + (f - 0.5) * 1.3; return [cos(a) * i * 0.17, 0.62 + sin(a) * i * 0.17, 0] }, { run: 0.3, waves: 0, phase: -i * 0.18, rest: 0.15, k: 4.5, thick: 0.016 })
  },
  gears(s) {
    for (const [x, y, R, n, w, e] of [[-0.4, 0.1, 0.52, 16, 0.18, 0], [0.5, -0.2, 0.325, 10, -0.288, 0.85]]) {
      const edge = (a) => R + 0.05 * Math.tanh(3 * sin(a * n + (e ? PI : 0)))
      const o = { move: [WHEEL, x, y, w], ember: e }
      for (const f of [-1, 1]) s.skin(PI * R * R, (u, v) => { const a = u * TAU, m = R * 0.24 + (edge(a) - R * 0.24) * v; return [x + cos(a) * m, y + sin(a) * m, f * 0.09] }, { ...o, flip: f > 0, paint: (q) => { const spoke = (q.a * 6) % 1; return q.b > 0.3 && q.b < 0.72 && spoke > 0.24 ? { l: 0.02 } : { l: 1.7 } } })
      s.skin(TAU * R * 0.2, (u, v) => { const a = u * TAU; return [x + cos(a) * edge(a), y + sin(a) * edge(a), (v - 0.5) * 0.18] }, { ...o, both: true, lum: 1.2 })
      s.skin(R * 0.4, (u, v) => { const a = u * TAU; return [x + cos(a) * R * 0.24, y + sin(a) * R * 0.24, (v - 0.5) * 0.18] }, { ...o, both: true, lum: 1.6, ember: 1 })
    }
  },
  shield(s) {
    const half = (v) => (v > 0 ? 0.68 : 0.68 * sqrt(max(0, 1 - abs(v) ** 1.8)))
    const at = (u, v) => { const y = v * 1.7 - 0.86, x = (u * 2 - 1) * half(y / 0.86); return [x, y + (y > 0.6 ? (y - 0.6) * 0.5 * cos(x / 0.68 * PI) : 0), -0.3 * (1 - (x / 0.72) ** 2) * (1 - (y / 1.3) ** 2)] }
    s.skin(2.4, at, { both: true, paint: (q) => { const edge = max(abs(q.a * 2 - 1), abs(q.b - 0.5) * 2); return edge > 0.93 ? { l: 3, e: 1 } : edge > 0.84 ? { l: 0.1 } : { l: 1, m: [PULSE, -q.b, 0.16, 0.62] } } })
    s.line(1, (f) => (f < 0.36 ? [-0.24 + f * 0.5, 0.02 - f * 0.56, -0.36] : [-0.06 + (f - 0.36) * 0.56, -0.18 + (f - 0.36) * 0.76, -0.36]), { thick: 0.055, k: 9, size: 1.2 })
  },
  // The plant, and its live twin drawn in light
  twin(s, r) {
    const parts = [[0, 0, 0, 0.62, 0.32, 0.5], [-0.16, 0.32, 0, 0.26, 0.2, 0.4], [0.2, 0.32, 0.1, 0.13, 0.46, 0.13]]
    for (const [x, y, z, w, h, d] of parts) {
      s.box(x - 0.68, y, z, w, h, d, { lum: 1.1 })
      const e = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
      e.forEach(([a, b], i) => { const [c, f] = e[(i + 1) % 4]; const X = x + 0.68
        for (const t of [y, y + h]) s.seg([X + a * w / 2, t, z + b * d / 2], [X + c * w / 2, t, z + f * d / 2], { k: 3 })
        s.seg([X + a * w / 2, y, z + b * d / 2], [X + a * w / 2, y + h, z + b * d / 2], { k: 3 }) })
      s.raw(w * h * d * 3, () => ({ x: x + 0.68 + (r() - 0.5) * w, y: y + floor(r() * 7) / 7 * h, z: z + (r() - 0.5) * d, nx: 0, ny: 0, nz: 0 }), { ember: 0.9, lum: 0.55 })
    }
    for (let i = 0; i < 7; i++) s.flow([-0.34, 0.1 + i * 0.05, (i - 3) * 0.06], [0.36, 0.1 + i * 0.05, (i - 3) * 0.06], { rise: 0.16, k: 5, speed: 0.24 })
    s.box(-0.68, -0.05, 0, 0.92, 0.05, 0.76, { lum: 0.6 }); s.ring(0.68, 0, 0, 0.5, 0.008, { flat: true, lum: 2, ember: 1 })
  },
  links(s) { for (let i = -1; i <= 1; i++) s.ring(i * 0.6, 0, 0, 0.42, 0.085, { lean: i ? PI / 2 - 0.15 : 0.42, ember: i ? 0 : 0.9, lum: 1.25, blocks: false }) },
  steps(s, _r) {
    for (let i = 0; i < 7; i++) s.box((i - 3) * 0.27, 0, 0, 0.27, 0.13 * (i + 1), 0.62, { ember: i === 6 ? 0.7 : 0, paint: (q) => (q.f === 4 ? { l: 1.5, e: 1, m: [PULSE, -i * 0.12, 0.28, 0.35] } : { l: 0.8 }) })
    person(s, 0.81, 0, 0.42, { lum: 1.6, lift: 0.91 })
  },
  ground(s) {
    const high = (x, z) => 0.5 * Math.exp(-((x - 0.3) ** 2 + z ** 2) * 4.6) + 0.3 * Math.exp(-((x + 0.75) ** 2 + (z - 0.2) ** 2) * 6) + 0.24 * Math.exp(-((x - 1.4) ** 2 + (z + 0.2) ** 2) * 5) + 0.035 * sin(x * 6) * cos(z * 7)
    s.skin(9, (u, v) => { const x = (u - 0.5) * 5, z = (v - 0.5) * 2.6; return [x, high(x, z), z] }, { flip: true, paint: (q) => { const fade = clamp(1.6 - abs(q.x) / 1.7) * clamp(3 - abs(q.z) * 2.2); return q.y / 0.05 % 1 < 0.2 ? { l: 2.2 * fade, e: q.y > 0.2 ? 1 : 0.2 } : { l: 0.6 * fade } } })
  },
  // The three results, drawn to count: 426 agents; what 100 costs now it costs 2.6; 15 systems, one record
  // Seven people, as many as on the page
  people(s) {
    floorOf(s, 1.35, { l: 0.45 })
    const P = [[-0.24, -0.34, 1.0, 1], [0.27, -0.3, 0.95, 0], [-0.72, -0.12, 0.96, 0], [0.74, -0.1, 1.0, 0], [-0.46, 0.3, 1.02, 0], [0.02, 0.34, 1.05, 0], [0.5, 0.32, 1.02, 0]]
    P.forEach(([x, z, k, e]) => person(s, x * 1.12, z, k, { ember: e ? 0.9 : 0, lum: e ? 1.6 : 1.15 }))
  },
  // A question and its answer
  talk(s) {
    for (const [x, y, z, w, h, e] of [[-0.26, 0.02, 0.24, 1.25, 0.66, 0], [0.34, -0.66, -0.24, 1.05, 0.54, 0.85]]) {
      s.box(x, y, z, w, h, 0.16, { ember: e, paint: (q) => { if (q.f !== 0) return { l: 1 }; const n = (1 - q.b) * 4, row = floor(n); const on = n % 1 > 0.36 && n % 1 < 0.68 && q.a > 0.1 && q.a < [0.8, 0.88, 0.7, 0.42][row]; return on ? { l: 2.4, e: e ? 0 : 1, m: [PULSE, row * 0.2 + q.a * 0.2, 0.2, 0.55] } : { l: 0.35 } } })
      s.box(e ? x + w * 0.3 : x - w * 0.3, y - 0.12, z, 0.16, 0.13, 0.1, { ember: e })
    }
  },
  // Case files on a shelf, one drawn out
  /* Partners: two halves of one bridge, a partner's side and ours, with traffic both ways */
  bridge(s) {
    const T = 0.56, END = 4.2, D = 0.2, up = 0.34, top = 1.0
    for (const side of [-1, 1]) {
      const ember = side > 0 ? 0.92 : 0, o = { ember, lum: 1.15, blocks: false }
      s.box((side * END) / 2, up - 0.05, 0, END, 0.05, D * 2, { ...o, lum: 0.95 })
      for (const z of [-D, D]) {
        s.box(side * T, 0, z, 0.075, top, 0.06, { ...o, lum: 1.5 })
        const main = (f) => { const x = f * T; return [side * x, up + 0.07 + (top - up - 0.07) * (x / T) ** 2, z] }
        const back = (f) => { const x = T + f * (1.6 - T); return [side * x, up + (top - up) * (1 - f) ** 1.7, z] }
        s.line(0.95, main, { ember, lum: 2.2, k: 4, thick: 0.014 })
        s.line(1.3, back, { ember, lum: 2.2, k: 4, thick: 0.014 })
        for (let i = 1; i < 9; i++) { const p = main(i / 9); s.seg(p, [p[0], up, z], { ember, lum: 1.2, k: 1.6, thick: 0.004 }) }
        for (let i = 1; i < 10; i++) { const p = back(i / 10); s.seg(p, [p[0], up, z], { ember, lum: 1.2, k: 1.6, thick: 0.004 }) }
        for (const x of [1.2, 1.8, 2.4, 3]) s.box(side * x, 0, z, 0.05, up - 0.05, 0.05, { ...o, lum: 0.8 })
      }
      for (const y of [0.62, 0.93]) s.box(side * T, y, 0, 0.06, 0.05, D * 2, { ...o, lum: 1.5 })
      s.flow([-side * END, up + 0.045, side * 0.09], [side * END, up + 0.045, side * 0.09], { ember: side > 0 ? 0 : 1, lum: 3, size: 1.7, k: 1.6, speed: 0.07, thick: 0.02 })
    }
    s.ring(0, up + 0.02, 0, 0.3, 0.012, { flat: true, blocks: false, paint: (q) => ({ l: 2.6, e: q.x > 0 ? 1 : 0, m: [PULSE, q.a * 2, 0.3, 0.45] }) }) // where the halves meet
    s.skin(3.2, (u, v) => { const x = (u - 0.5) * 5.4, z = (v - 0.5) * 2; return [x, -0.02 + 0.012 * sin(x * 9 + z * 4), z] }, { flip: true, lum: 0.3, paint: (q) => ({ l: 0.42 * clamp(1.5 - abs(q.x) / 1.9), e: q.x > 0 ? 0.6 : 0.05 }) })
  },
  /* One proposal: hosting, GPUs, the OS and the deployment, floating as one stack */
  stack(s) {
    const plate = (y, ember) => s.box(0, y, 0, 1.24, 0.05, 1.24, { ember, lum: 0.32, blocks: false })
    const at = (n) => n * 0.72
    plate(at(0), 0) // hosting: racks
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) s.box((i - 1.5) * 0.27, at(0) + 0.05, (j - 0.5) * 0.52, 0.17, 0.24, 0.34, { ember: i === 1 && j === 0 ? 0.8 : 0, lum: 1.1 })
    plate(at(1), 0) // GPUs: two cards, each with its fan
    for (const x of [-0.29, 0.29]) {
      s.box(x, at(1) + 0.05, 0, 0.48, 0.1, 0.94, { lum: 0.9 })
      for (const z of [-0.23, 0.23]) s.ring(x, at(1) + 0.17, z, 0.16, 0.022, { flat: true, blocks: false, paint: (q) => ({ l: 1.7, e: 0.6, m: [PULSE, q.a * 3, 0.5, 0.35] }) })
    }
    plate(at(2), 0.9) // KOGO OS: one core among its tiles
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      if ((i === 1 || i === 2) && (j === 1 || j === 2)) continue
      s.box((i - 1.5) * 0.28, at(2) + 0.05, (j - 1.5) * 0.28, 0.2, 0.05, 0.2, { ember: 0.8, lum: 1 })
    }
    s.box(0, at(2) + 0.05, 0, 0.42, 0.17, 0.42, { ember: 1, lum: 1.7 })
    plate(at(3), 0.9) // the deployment: workflows joined up
    const spots = [[-0.42, -0.36], [0.02, -0.08], [0.42, -0.4], [-0.3, 0.38], [0.4, 0.34]]
    for (const [x, z] of spots) s.ball(x, at(3) + 0.15, z, x === 0.02 ? 0.12 : 0.075, { ember: x === 0.02 ? 1 : 0, lum: 1.6 })
    for (const i of [0, 2, 3, 4]) s.seg([spots[1][0], at(3) + 0.15, spots[1][1]], [spots[i][0], at(3) + 0.15, spots[i][1]], { ember: 0.9, k: 3 })
    for (const x of [-0.6, 0.6]) for (const z of [-0.6, 0.6]) s.seg([x, 0, z], [x, at(3), z], { ember: 0.7, k: 1.2 }) // what holds it together
  },
  shelf(s) {
    s.box(0, -0.06, 0, 2, 0.06, 0.8, { lum: 0.6, edge: 2 })
    for (let i = 0; i < 13; i++) {
      const out = i === 8, h = 0.68 + hash(i, 4) * 0.2
      s.box(-0.87 + i * 0.145, out ? 0.14 : 0, out ? -0.2 : 0, 0.115, h, 0.6, { ember: out ? 0.95 : 0, lum: out ? 1.4 : 1, paint: (q) => (q.f === 0 && abs(q.b - 0.76) < 0.07 && q.a > 0.2 && q.a < 0.8 ? { l: 2.4, e: out ? 0 : 1 } : q.f === 0 && abs(q.b - 0.16) < 0.012 ? { l: 2 } : { l: 0.8 }) })
    }
  },
}

/* Letters cut from solid: `front` and `rim` are points of the flat shape, x and y */
function letters(s, r, data, deep) {
  if (!data?.front?.length) return
  const pick = (list) => { const i = floor(r() * (list.length / 2)) * 2; return [list[i], list[i + 1]] }
  s.raw(1.5, () => { const [x, y] = pick(data.front); return { x: x + (r() - 0.5) * 0.008, y: y + (r() - 0.5) * 0.008, z: -deep / 2, nx: 0, ny: 0, nz: 0 } }, { paint: (q) => ({ l: 0.42 + 0.4 * clamp(0.5 - q.x * 0.5 + q.y), e: clamp(0.12 + q.x * 0.5), m: [PULSE, q.x * 0.5 - q.y, 0.1, 0.55] }) })
  s.raw(1.1, () => { const [x, y] = pick(data.rim); const f = r(); return { x, y, z: (f - 0.5) * deep, nx: 0, ny: 0, nz: 0, a: f } }, { paint: (q) => ({ l: q.a < 0.12 ? 1 : 0.5 * (1 - q.a), e: 0.85 }) })
}

/* One shape as a buffer of `count` grains. The last few per cent are dust in the air around it. */
export function buildShape(name, count, data) {
  const out = new Float32Array(count * STRIDE)
  const r = rng(7)
  const v = viewOf(name)
  const [base, part] = name.split(':')
  const studied = studio(r)
  const { api, solids } = studied
  SHAPES[base](api, r, false, data)
  const surfaces = part ? studied.surfaces.filter((q) => (q.o.col ?? 0) === part - 1) : studied.surfaces
  const eye = [-FAR * cos(v.tilt) * sin(v.yaw), FAR * sin(v.tilt) + (v.oy || 0), -FAR * cos(v.tilt) * cos(v.yaw)]
  const total = surfaces.reduce((n, s) => n + s.area, 0)
  const sums = []
  surfaces.reduce((n, s) => { sums.push(n + s.area); return n + s.area }, 0)
  let n = 0
  const put = (p, e, tone, size, col, m) => {
    const i = n++ * STRIDE
    // on screen y points down
    out[i] = p.x; out[i + 1] = -p.y; out[i + 2] = p.z
    out[i + 3] = p.nx; out[i + 4] = -p.ny; out[i + 5] = p.nz
    out[i + 6] = e + Math.min(0.99, tone); out[i + 7] = size; out[i + 8] = col
    if (m) { out[i + 9] = m[0]; out[i + 10] = m[1]; out[i + 11] = m[0] === WHEEL ? -m[2] : m[2]; out[i + 12] = m[0] === WHEEL ? -m[3] : m[3] }
  }
  const solid = surfaces.length ? floor(count * 0.965) : 0
  // three objects in a row do not shade one another
  const near = (c) => solids.filter((q) => q.col === c)
  const groups = { '-1': near(-1), 0: near(0), 1: near(1) }
  for (let tries = 0; n < solid && tries < count * 60; tries++) {
    const pick = r() * total
    let lo = 0, hi = sums.length - 1
    while (lo < hi) { const mid = (lo + hi) >> 1; if (sums[mid] < pick) lo = mid + 1; else hi = mid }
    const { at, o } = surfaces[lo]
    const p = at()
    if (o.lift) p.y += o.lift
    if (o.snap) { p.x = Math.round(p.x / o.snap) * o.snap + (r() - 0.5) * 0.006; p.z = Math.round(p.z / o.snap) * o.snap + (r() - 0.5) * 0.006 }
    if (o.keep && !o.keep(p)) continue
    const t = o.paint?.(p) || {}
    const l = (t.l ?? 1) * (o.lum ?? 1)
    const move = p.move || t.m || o.move
    const col = part ? 0 : p.col ?? o.col ?? 0
    let light = l, ember = t.e ?? o.ember ?? 0
    if (!o.free) {
      let dx = eye[0] - p.x, dy = eye[1] - p.y, dz = eye[2] - p.z
      const far = hypot(dx, dy, dz); dx /= far; dy /= far; dz /= far
      let face = p.nx * dx + p.ny * dy + p.nz * dz
      if (o.both && face < 0) { p.nx = -p.nx; p.ny = -p.ny; p.nz = -p.nz; face = -face }
      const turns = o.move && (o.move[0] === SPIN || o.move[0] === WHEEL)
      if (!turns && face < 0.01) continue
      let key = max(0, p.nx * KEY[0] + p.ny * KEY[1] + p.nz * KEY[2])
      let warm = max(0, p.nx * WARM[0] + p.ny * WARM[1] + p.nz * WARM[2]) * 0.85 + (1 - clamp(face)) ** 3 * 0.5
      const here = groups[o.col ?? 0]
      if (here.length && !turns) {
        const lx = p.x + p.nx * 0.004, ly = p.y + p.ny * 0.004, lz = p.z + p.nz * 0.004
        if (hits(here, lx, ly, lz, dx, dy, dz, far)) continue
        if (key > 0.02 && hits(here, lx, ly, lz, ...KEY, 9)) key *= 0.1
      }
      const sum = 0.05 + key ** 1.35 * 1.25 + warm * 0.5
      light = l * (t.e === 1 || l > 2.2 ? max(0.55, sum) : sum)
      if (t.e === undefined) ember = max(ember, (warm * 0.5) / sum)
    } else if (o.seen && hits([{ t: 1, x: 0, y: 0, z: 0, w: 0.93, h: 0.93, d: 0.93 }], p.x, p.y, p.z, ...(() => { const d = [eye[0] - p.x, eye[1] - p.y, eye[2] - p.z], q = hypot(...d); return d.map((c) => c / q) })(), 9)) continue
    if (r() > 0.05 + light * 0.6) continue
    put(p, r() < ember ? 1 : 0, 0.12 + Math.sqrt(light / 2.4) * 0.86, (t.s ?? o.size ?? 1) * (0.72 + r() * r() * 0.75), col, move)
  }
  // a shape that ran short repeats itself, a hair away
  for (let i = 0, base = n; n < solid && base; i++) { out.copyWithin(n * STRIDE, (i % base) * STRIDE, (i % base + 1) * STRIDE); out[n * STRIDE] += (r() - 0.5) * 0.006; n++ }
  while (n < count) {
    const a = r() * TAU, m = 0.5 + r() * 1.5
    put({ x: cos(a) * m, y: (r() - 0.35) * 1.5, z: sin(a) * m, nx: 0, ny: 0, nz: 0 }, r() < 0.4 ? 1 : 0, 0.2 + r() * 0.4, 0.5 + r() * 1.3, v.row ? r() * 2 - 1 : 0, [DRIFT, 0.05 + r() * 0.12, r() * TAU, 0.15 + r() * 0.3])
  }
  return out
}
