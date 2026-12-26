// A tiny pixel-art toolkit. A Pix is a 480 x 270 grid of colors that the scenes draw on.
// No smoothing anywhere: in-between shades are made by "dithering", alternating the pixels of
// two colors in a fixed pattern, the way old games did it.

export const W = 480
export const H = 270

export type Color = string | number   // '#rrggbb', or the packed number col() turns it into
type Point = [number, number]

const packed = new Map<string, number>()
export function col(c: Color): number {
  if (typeof c === 'number') return c
  let n = packed.get(c)
  if (n === undefined) {
    const v = parseInt(c.slice(1), 16)
    n = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0   // canvas order: ABGR
    packed.set(c, n)
  }
  return n
}

export function mixed(a: Color, b: Color, t: number): number {
  const x = col(a), y = col(b)
  const ch = (s: number) => {
    const p = (x >> s) & 255
    return Math.round(p + (((y >> s) & 255) - p) * t) << s
  }
  return (0xff000000 | ch(0) | ch(8) | ch(16)) >>> 0
}

// The dithering pattern: a threshold from 0 to 1 for each pixel of a repeating 4 x 4 tile
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16)
export const bayer = (x: number, y: number) => BAYER[(y & 3) * 4 + (x & 3)]

// Choose from a palette (dark to light) for a brightness v of 0..1, dithering between neighbors
export function shade(palette: Color[], v: number, x: number, y: number): number {
  const f = Math.max(0, Math.min(0.9999, v)) * (palette.length - 1)
  const i = Math.floor(f)
  return col(palette[f - i > bayer(x, y) ? i + 1 : i])
}

// Random numbers that come out the same every time, so a scene always looks alike
export function rng(seed: number): () => number {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Smooth random curve, for hills: a value of 0..1 for each x
export function wave(seed: number, x: number, scale: number): number {
  const at = (i: number) => rng(seed * 7919 + i * 104729)()
  const f = x / scale, i = Math.floor(f), t = f - i, s = t * t * (3 - 2 * t)
  return at(i) * (1 - s) + at(i + 1) * s
}

const FONT: Record<string, string> = {
  A: '757755', B: '656566', C: '744447', D: '655556', E: '746447', F: '746444', G: '745557', H: '557555', I: '722227',
  J: '111157', K: '556655', L: '444447', M: '577555', N: '655555', O: '755557', P: '755744', Q: '755571', R: '756655',
  S: '743117', T: '722222', U: '555557', V: '555552', W: '555775', X: '552255', Y: '557222', Z: '712447',
  0: '755557', 1: '262227', 2: '712447', 3: '713117', 4: '557111', 5: '746117', 6: '746557', 7: '711222', 8: '752557', 9: '755711',
  '.': '000002', '-': '007000', '?': '712202', '!': '222202', '/': '112244', ' ': '000000', "'": '220000', '$': '236362',
}

export class Pix {
  data = new Uint32Array(W * H)

  copy(from: Pix) { this.data.set(from.data) }
  get(x: number, y: number) { return this.data[Math.max(0, Math.min(H - 1, y | 0)) * W + Math.max(0, Math.min(W - 1, x | 0))] }
  set(x: number, y: number, c: Color) {
    x = Math.round(x); y = Math.round(y)
    if (x >= 0 && y >= 0 && x < W && y < H) this.data[y * W + x] = col(c)
  }
  mix(x: number, y: number, c: Color, a: number) {
    x = Math.round(x); y = Math.round(y)
    if (x >= 0 && y >= 0 && x < W && y < H) this.data[y * W + x] = mixed(this.data[y * W + x], c, a)
  }
  rect(x: number, y: number, w: number, h: number, c: Color) {
    const n = col(c), x0 = Math.max(0, Math.round(x)), x1 = Math.min(W, Math.round(x + w))
    for (let j = Math.max(0, Math.round(y)); j < Math.min(H, Math.round(y + h)); j++) this.data.fill(n, j * W + x0, Math.max(j * W + x0, j * W + x1))
  }
  // See-through rectangle
  veil(x: number, y: number, w: number, h: number, c: Color, a: number) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.mix(i, j, c, a)
  }
  // Dithered blend through a list of colors, top to bottom ('y') or left to right ('x')
  grad(x: number, y: number, w: number, h: number, colors: Color[], dir: 'x' | 'y' = 'y') {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      this.set(x + i, y + j, shade(colors, dir === 'y' ? j / h : i / w, x + i, y + j))
    }
  }
  line(x0: number, y0: number, x1: number, y1: number, c: Color, thick = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))))
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n
      if (thick === 1) this.set(x, y, c)
      else this.rect(x - thick / 2, y - thick / 2, thick, thick, c)
    }
  }
  path(points: Point[], c: Color, thick = 1) {
    for (let i = 1; i < points.length; i++) this.line(...points[i - 1], ...points[i], c, thick)
  }
  // Filled shape. `c` may be a function, for textures and shading.
  poly(points: Point[], c: Color | ((x: number, y: number) => Color)) {
    const ys = points.map((p) => p[1])
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(H - 1, Math.max(...ys)); y++) {
      const xs: number[] = []
      points.forEach(([ax, ay], i) => {
        const [bx, by] = points[(i + 1) % points.length]
        if ((ay <= y + 0.5) !== (by <= y + 0.5)) xs.push(ax + ((y + 0.5 - ay) / (by - ay)) * (bx - ax))
      })
      xs.sort((a, b) => a - b)
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) this.set(x, y, typeof c === 'function' ? c(x, y) : c)
      }
    }
  }
  oval(cx: number, cy: number, rx: number, ry: number, c: Color | ((x: number, y: number) => Color)) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.set(x, y, typeof c === 'function' ? c(x, y) : c)
    }
  }
  ring(cx: number, cy: number, r: number, c: Color, thick = 1, squash = 1) {
    for (let y = Math.floor(cy - r * squash - thick); y <= cy + r * squash + thick; y++) for (let x = Math.floor(cx - r - thick); x <= cx + r + thick; x++) {
      const d = Math.hypot(x - cx, (y - cy) / squash)
      if (Math.abs(d - r) < thick / 2) this.set(x, y, c)
    }
  }
  // Soft light, brightest in the middle
  glow(cx: number, cy: number, r: number, c: Color, strength = 0.6, squash = 1) {
    for (let y = Math.floor(cy - r * squash); y <= cy + r * squash; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const d = Math.hypot(x - cx, (y - cy) / squash) / r
      if (d >= 1) continue
      const a = (1 - d) ** 2 * strength * 6
      const step = (Math.floor(a) + (a % 1 > bayer(x, y) ? 1 : 0)) / 6   // six steps of brightness, dithered
      if (step > 0) this.mix(x, y, c, Math.min(1, step))
    }
  }
  // A lump of balls lit from one side: clouds, treetops, smoke, bushes.
  // `rough` breaks up the shading so it looks like leaves.
  blob(balls: [number, number, number][], palette: Color[], light: Point = [-0.5, -0.8], rough = 0, seed = 1) {
    const x0 = Math.floor(Math.min(...balls.map((b) => b[0] - b[2]))), x1 = Math.max(...balls.map((b) => b[0] + b[2]))
    const y0 = Math.floor(Math.min(...balls.map((b) => b[1] - b[2]))), y1 = Math.max(...balls.map((b) => b[1] + b[2]))
    const r = rng(seed)
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let top = -1, v = 0
      for (const [bx, by, br] of balls) {
        const dx = (x - bx) / br, dy = (y - by) / br, d = dx * dx + dy * dy
        if (d > 1) continue
        const z = Math.sqrt(1 - d)
        if (z * br > top) {
          top = z * br
          v = 0.45 + 0.42 * (dx * light[0] + dy * light[1]) + 0.18 * z
        }
      }
      const n = r()
      if (top >= 0 && !(rough && top < 2 && n < 0.5)) this.set(x, y, shade(palette, v + (n - 0.5) * rough, x, y))
    }
  }
  // Hills: fills from a wavy line down to `bottom`
  hills(seed: number, y: number, height: number, scale: number, c: Color | ((x: number, y: number, top: number) => Color), bottom = H, x0 = 0, x1 = W) {
    for (let x = x0; x < x1; x++) {
      const top = Math.round(y - height * (0.7 * wave(seed, x, scale) + 0.3 * wave(seed + 9, x, scale / 3.7)))
      for (let j = top; j < bottom; j++) this.set(x, j, typeof c === 'function' ? c(x, j, top) : c)
    }
  }
  // Little pictures written as text: each letter is a color in `key`, a space is see-through
  sprite(x: number, y: number, rows: string[], key: Record<string, Color>, flip = false) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => {
      if (key[ch] !== undefined) this.set(x + (flip ? row.length - 1 - i : i), y + j, key[ch])
    }))
  }
  text(x: number, y: number, words: string, c: Color, size = 1) {
    [...words].forEach((ch, n) => [...(FONT[ch] ?? FONT[' '])].forEach((bits, j) => {
      for (let i = 0; i < 3; i++) if (Number(bits) & (4 >> i)) this.rect(x + (n * 4 + i) * size, y + j * size, size, size, c)
    }))
  }
  // Water: mirrors what's above `y`, wobbling, and tinted more with depth
  water(y: number, h: number, t: number, tint: Color, o: { wobble?: number; near?: number; far?: number; squeeze?: number; x?: number; w?: number } = {}) {
    const { wobble = 2, near = 0.35, far = 0.8, squeeze = 1, x: x0 = 0, w = W } = o
    for (let j = 0; j < h; j++) {
      const from = Math.max(0, Math.floor(y - 1 - j * squeeze))
      const shift = Math.round(Math.sin(j * 0.55 + t * 1.7) * wobble * (0.3 + j / h) + Math.sin(j * 0.21 - t) * wobble * 0.5)
      const a = near + (far - near) * (j / h)
      for (let x = x0; x < x0 + w; x++) {
        const sx = Math.max(0, Math.min(W - 1, x + shift))
        this.data[(y + j) * W + x] = mixed(this.data[from * W + sx], tint, a)
      }
    }
  }
  // Falling things (snow, rain, petals), worked out from the time alone
  fall(t: number, n: number, seed: number, draw: (x: number, y: number, i: number) => void, o: { vx?: number; vy?: number; sway?: number } = {}) {
    const { vx = -4, vy = 14, sway = 4 } = o, r = rng(seed)
    for (let i = 0; i < n; i++) {
      const x0 = r() * W, y0 = r() * H, s = 0.6 + r() * 0.8, p = r() * 6.28
      const x = (((x0 + t * vx * s + Math.sin(t * 0.8 + p) * sway) % W) + W) % W
      draw(x, (y0 + t * vy * s) % H, i)
    }
  }
}

export interface Painter { paint: (ctx: CanvasRenderingContext2D, t: number) => void }
// What each scene file provides: draw the parts that never move, and return the part that does
export type SceneArt = (still: Pix) => (p: Pix, t: number) => void

export function makePainter(art: SceneArt): Painter {
  const still = new Pix()
  const animate = art(still)
  const frame = new Pix()
  const image = new ImageData(new Uint8ClampedArray(frame.data.buffer as ArrayBuffer), W, H)
  return {
    paint(ctx, t) {
      frame.copy(still)
      animate(frame, t)
      ctx.putImageData(image, 0, 0)
    },
  }
}
