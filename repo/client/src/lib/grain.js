/* Draws the grain sculptures (grainShapes.js) with WebGL: each grain knows its
   place in two shapes, so a change of shape is only a number going 0 to 1. */
import { FAR, STRIDE, viewOf } from './grainShapes'

/* ---- shapes, built once and shared by every field on the page ---- */
const built = new Map()
let worker = null
let jobs = 0
const waiting = new Map()

function build(name, count, data) {
  if (worker === null) {
    try {
      worker = new Worker(new URL('./grain.worker.js', import.meta.url), { type: 'module' })
      worker.onmessage = ({ data: d }) => { waiting.get(d.id)?.done(d.grains); waiting.delete(d.id) }
      worker.onerror = () => { // no worker here: build on the page instead
        worker = false
        for (const w of waiting.values()) w.again()
        waiting.clear()
      }
    } catch { worker = false }
  }
  const here = () => import('./grainShapes').then((m) => m.buildShape(name, count, data))
  if (!worker) return here()
  return new Promise((done) => {
    const id = jobs++
    waiting.set(id, { done, again: () => here().then(done) })
    worker.postMessage({ id, name, count, data })
  })
}

/* The flat shape of a word or of a picture with a clear ground: its points and its outline */
async function flat(draw, w, h) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })
  await draw(g)
  const { data } = g.getImageData(0, 0, w, h)
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 120
  let top = h, foot = 0, left = w, right = 0
  const front = [], rim = []
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
    if (!on(x, y)) continue
    top = Math.min(top, y); foot = Math.max(foot, y); left = Math.min(left, x); right = Math.max(right, x)
    front.push(x, y)
    if (!on(x - 2, y) || !on(x + 2, y) || !on(x, y - 2) || !on(x, y + 2)) rim.push(x, y)
  }
  const k = 2 / Math.max(1, right - left)
  const fit = (list) => Float32Array.from(list, (v, i) => (i % 2 ? (top + foot) / 2 - v : v - (left + right) / 2) * k)
  return { front: fit(front), rim: fit(rim), ratio: (foot - top) / Math.max(1, right - left) }
}
const word = async (text) => {
  const t = text.replace('-', '\u2212')
  const face = getComputedStyle(document.documentElement).getPropertyValue('--font-display') || 'sans-serif'
  const font = `600 220px ${face}`
  await document.fonts?.load?.(font)
  const probe = document.createElement('canvas').getContext('2d')
  probe.font = font
  return flat((g) => { g.font = font; g.textBaseline = 'alphabetic'; g.fillText(t, 20, 230) }, Math.ceil(probe.measureText(t).width) + 40, 290)
}
const picture = async (src) => {
  const image = new Image()
  image.src = src
  await image.decode()
  const w = 1200, h = Math.round((image.naturalHeight / image.naturalWidth) * w)
  return flat((g) => g.drawImage(image, 0, 0, w, h), w, h)
}
const earth = async () => { // where there is land, from the map the site already ships
  const image = new Image()
  image.src = '/images/globe/earth.png'
  await image.decode()
  const w = Math.min(1440, image.naturalWidth), h = w / 2
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })
  g.drawImage(image, 0, 0, w, h)
  const { data } = g.getImageData(0, 0, w, h)
  return { land: { w, h, px: Uint8Array.from({ length: w * h }, (_, i) => (data[i * 4] >= 48 ? 1 : 0)) } }
}

/* `text`: the word for "number", the picture's address for "mask" */
export function grains(shape, count, text = '') {
  const key = `${shape}|${count}|${text}`
  if (!built.has(key)) {
    const need = shape === 'globe' ? earth() : shape === 'number' ? word(text) : shape === 'mask' ? picture(text) : Promise.resolve()
    const entry = { key, data: null }
    entry.ready = need.catch(() => null).then((d) => build(shape, count, d)).then((g) => { entry.data = g; return entry })
    built.set(key, entry)
  }
  return built.get(key)
}

/* Fit a shape into a box: px per unit, view angles, and the column spacing for rows of three. */
export function fit(shape, box) {
  const v = viewOf(shape)
  const unit = Math.min(box.h / 2 / v.hh, v.hw ? box.w / (v.row ? 3 : 1) / 2 / v.hw : Infinity)
  return { yaw: v.yaw, tilt: v.tilt, unit, oy: v.oy || 0, spread: box.w / 3 / unit }
}

const PLACE = (s) => `
vec4 place${s}(out float glow, out float near) {
  vec3 p = a${s}Pos; vec3 n = a${s}Nor; vec4 m = a${s}Move; float k = m.x;
  float light = 1.0; float lit = 1.0;
  if (k == 1.0 || k == 4.0) {
    float w = uTime * m.w; float c = cos(w); float q = sin(w);
    if (k == 1.0) { p.xz -= m.yz; p.xz = vec2(p.x * c + p.z * q, p.z * c - p.x * q) + m.yz; n.xz = vec2(n.x * c + n.z * q, n.z * c - n.x * q); }
    else { p.xy -= m.yz; p.xy = vec2(p.x * c - p.y * q, p.y * c + p.x * q) + m.yz; n.xy = vec2(n.x * c - n.y * q, n.y * c + n.x * q); }
  } else if (k == 2.0) {
    float f = fract(uTime * m.y + m.z); p += n * f; p.y -= sin(f * 3.14159) * m.w; light = min(1.0, min(f, 1.0 - f) * 9.0); n = vec3(0.0);
  } else if (k == 3.0) { p.y += m.y * sin(uTime * m.w + m.z); }
  else if (k == 5.0) { float d = length(p.xz); float w = sin(d * m.z - uTime * m.w); p.y -= max(0.0, w) * m.y * min(1.0, d * 1.5); light = 0.4 + 0.75 * max(0.0, w); }
  else if (k == 6.0) { float f = fract(m.y - uTime * m.z); light = m.w + (1.35 - m.w) * smoothstep(0.55, 1.0, f) ; }
  else if (k == 7.0) { p += m.y * vec3(sin(uTime * m.w + m.z), sin(uTime * m.w * 0.7 + m.z * 2.0), cos(uTime * m.w * 0.8 + m.z)); light = 0.5; }
  else if (k == 9.0) { p.z += m.y * sin(p.x * m.z + p.y * 2.0 + uTime * m.w); p.y += m.y * 0.5 * sin(p.x * 2.0 - uTime * m.w); }
  float yaw = u${s}View.x + uTurn; float cy = cos(yaw); float sy = sin(yaw); float ct = cos(u${s}View.y); float st = sin(u${s}View.y);
  float z1 = p.x * sy + p.z * cy; float x1 = p.x * cy - p.z * sy; float y0 = p.y + u${s}View.z;
  vec3 e = vec3(x1, y0 * ct - z1 * st, y0 * st + z1 * ct);
  if (dot(n, n) > 0.2) {
    float nz1 = n.x * sy + n.z * cy; vec3 t = vec3(n.x * cy - n.z * sy, n.y * ct - nz1 * st, n.y * st + nz1 * ct);
    light *= smoothstep(-0.12, 0.1, dot(t, normalize(vec3(0.0, 0.0, -FAR) - e)));
  }
  float f = FAR / max(1.0, FAR + e.z);
  vec2 at = u${s}At.xy + vec2(e.x, e.y) * f * u${s}View.w + vec2(a${s}Look.z * u${s}At.z * u${s}View.w, 0.0);
  vec4 r = u${s}Keep; vec2 out2 = max(vec2(r.x - at.x, r.y - at.y), vec2(at.x - r.z, at.y - r.w));
  light *= 1.0 - clamp(max(out2.x, out2.y) / uFade, 0.0, 1.0);
  light *= clamp(1.15 - e.z * 0.42, 0.25, 1.3) * u${s}At.w;
  glow = light; near = e.z;
  float tone = fract(a${s}Look.x); glow *= tone * tone * 1.25 + 0.04;
  return vec4(at, f * a${s}Look.y * clamp(u${s}View.w / 300.0, 0.85, 1.7), floor(a${s}Look.x));
}`
const VERT = `
precision highp float;
#define FAR ${FAR.toFixed(1)}
attribute vec3 aAPos, aANor, aALook, aBPos, aBNor, aBLook; attribute vec4 aAMove, aBMove; attribute vec4 aSeed;
uniform vec4 uAView, uBView, uAAt, uBAt, uAKeep, uBKeep; uniform vec2 uSize;
uniform float uTime, uTurn, uMix, uDpr, uShare, uLoose, uFade;
varying vec4 vColor; varying float vSoft;
${PLACE('A')}${PLACE('B')}
void main() {
  float ga, za, gb, zb; vec4 a = placeA(ga, za); vec4 p = a; float g = ga; float z = za;
  if (uMix > 0.0) {
    vec4 b = placeB(gb, zb);
    float m = clamp(uMix * 1.5 - aSeed.x * 0.5, 0.0, 1.0); m = m * m * (3.0 - 2.0 * m);
    float swing = sin(m * 3.14159);
    p = mix(a, b, m); p.w = m > 0.5 ? b.w : a.w; g = mix(ga, gb, m); z = mix(za, zb, m);
    float turn = aSeed.y * 6.283 + m * 2.2;
    p.xy += vec2(cos(turn), sin(turn)) * swing * (0.25 + aSeed.z) * uLoose;
    g *= 1.0 - 0.35 * swing;
    if (uFade < 20.0) { // held inside its box on the way too
      vec2 o = max(vec2(uBKeep.x - p.x, uBKeep.y - p.y), vec2(p.x - uBKeep.z, p.y - uBKeep.w));
      g *= 1.0 - clamp(max(o.x, o.y) / uFade, 0.0, 1.0);
    }
  }
  float blur = clamp(abs(z + 0.15) - 0.55, 0.0, 1.3) * 1.5;
  float q = p.z * (p.w > 0.5 ? 1.55 : 1.35);
  float wide = q + blur + 0.5;
  g *= (q * q) / (wide * wide) * 1.9;
  if (aSeed.w > uShare) g = 0.0;
  gl_Position = g < 0.012 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(p.x / uSize.x * 2.0 - 1.0, 1.0 - p.y / uSize.y * 2.0, 0.0, 1.0);
  gl_PointSize = max(1.0, wide * uDpr * 1.25);
  vec3 ember = mix(vec3(1.0, 0.34, 0.02), vec3(1.0, 0.5, 0.2), aSeed.y);
  vColor = vec4(p.w > 0.5 ? ember : vec3(0.96, 0.9, 0.85), clamp(g, 0.0, 1.0)); vSoft = clamp(0.35 + blur, 0.35, 1.0);
}`
const FRAG = `
precision mediump float; varying vec4 vColor; varying float vSoft;
void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = vColor.a * (1.0 - smoothstep(1.0 - vSoft, 1.0, d)); gl_FragColor = vec4(vColor.rgb * a, a * 0.92); }`

const OPEN = [-1e5, -1e5, 1e5, 1e5]

/* One canvas. `loose`: how far, in px, grains stray while a shape changes; `fade`: over how many
   px they go out past `keep`; `over`: keep what
   is already drawn in this frame. draw({ from, to, mix, time }): a scene is
   { grains, view, cx, cy, keep: [l, t, r, b], light }. Returns null without WebGL. */
export function createGrain(canvas, count) {
  const gl = canvas?.getContext?.('webgl', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'low-power' })
  if (!gl?.createShader) return null
  let program, spots, unis, seeds, buffers, w = 0, h = 0, dpr = 1
  const setup = () => {
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
    program = gl.createProgram()
    gl.attachShader(program, shader(gl.VERTEX_SHADER, VERT))
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false
    gl.useProgram(program)
    spots = {}; unis = {}; buffers = new Map()
    for (const s of ['A', 'B']) for (const n of ['Pos', 'Nor', 'Look', 'Move']) spots[s + n] = gl.getAttribLocation(program, `a${s}${n}`)
    for (const n of ['AView', 'BView', 'AAt', 'BAt', 'AKeep', 'BKeep', 'Size', 'Time', 'Turn', 'Mix', 'Dpr', 'Share', 'Loose', 'Fade']) unis[n] = gl.getUniformLocation(program, `u${n}`)
    seeds = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, seeds)
    gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: count * 4 }, () => Math.random()), gl.STATIC_DRAW)
    const at = gl.getAttribLocation(program, 'aSeed')
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, 4, gl.FLOAT, false, 0, 0)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    return true
  }
  if (!setup()) return null
  let lost = false
  const onLost = (e) => { e.preventDefault(); lost = true }
  const onBack = () => { lost = !setup(); if (!lost) gl.viewport(0, 0, canvas.width, canvas.height) }
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onBack)

  const bind = (side, entry) => {
    let b = buffers.get(entry.key)
    if (!b) {
      b = gl.createBuffer()
      buffers.set(entry.key, b)
      gl.bindBuffer(gl.ARRAY_BUFFER, b)
      gl.bufferData(gl.ARRAY_BUFFER, entry.data, gl.STATIC_DRAW)
    } else gl.bindBuffer(gl.ARRAY_BUFFER, b)
    let off = 0
    for (const [n, size] of [['Pos', 3], ['Nor', 3], ['Look', 3], ['Move', 4]]) {
      const at = spots[side + n]
      if (at >= 0) { gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, STRIDE * 4, off * 4) }
      off += size
    }
  }
  const scene = (side, s) => {
    bind(side, s.grains)
    gl.uniform4f(unis[`${side}View`], s.view.yaw, s.view.tilt, s.view.oy, s.view.unit)
    gl.uniform4f(unis[`${side}At`], s.cx, s.cy, s.view.spread, s.light ?? 1)
    gl.uniform4fv(unis[`${side}Keep`], s.keep || OPEN)
  }
  return {
    /* makes the graphics card hold a shape before it is needed */
    warm(entry) { if (!lost && entry.data) bind('B', entry) },
    /* sharp on a high-density screen, but never more than about 7 million pixels */
    resize(cw, ch) {
      w = cw; h = ch
      dpr = Math.min(2, window.devicePixelRatio || 1, Math.max(1, Math.sqrt(7e6 / (w * h || 1))))
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
    },
    draw({ from, to, mix = 0, time, share = 1, loose = h * 0.1, fade = 60, over = false }) {
      if (lost || !w || !h) return
      if (!over) {
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
      }
      scene('A', from)
      scene('B', to || from)
      gl.uniform2f(unis.Size, w, h)
      gl.uniform1f(unis.Time, time)
      gl.uniform1f(unis.Turn, Math.sin(time * 0.16) * 0.12)
      gl.uniform1f(unis.Mix, to ? mix : 0)
      gl.uniform1f(unis.Dpr, dpr)
      gl.uniform1f(unis.Share, share)
      gl.uniform1f(unis.Loose, loose)
      gl.uniform1f(unis.Fade, fade)
      gl.drawArrays(gl.POINTS, 0, count)
    },
    clear() { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT) },
    end() {
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onBack)
      if (lost) return
      for (const b of buffers.values()) gl.deleteBuffer(b)
      gl.deleteBuffer(seeds)
      gl.deleteProgram(program)
    },
  }
}
