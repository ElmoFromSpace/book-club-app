import { H, W, bayer, mixed, rng, shade, type Color, type Pix, type SceneArt } from './px'

// Dune: all six books in one desert, read left to right, with the worm running through them.
//   Dune: the city, the ornithopters, riders on the worm     Messiah: a blind man walks away
//   Children: a boy in golden skin, leaping the dunes        God Emperor: the desert turned green
//   Heretics: a girl who dances for the worm                 Chapterhouse: an orchard, going to sand
const CENTERS = [40, 140, 212, 290, 366, 448]   // where each book's stretch is centered

// Blend from one book's colors to the next, by dithering
function eraAt(x: number, y: number): number {
  let i = 0
  while (i < 5 && x > CENTERS[i + 1]) i++
  if (i === 5 || x < CENTERS[0]) return i
  const k = (x - CENTERS[i]) / (CENTERS[i + 1] - CENTERS[i])
  return i + ((k - 0.5) * 1.7 + 0.5 > bayer(x + 1, y + 2) ? 1 : 0)
}

const SKY: Color[][] = [
  ['#7a2c3c', '#c2543a', '#ee8f3e', '#ffcf74'], ['#1c1440', '#43265c', '#8a4066', '#d8785c'], ['#070b26', '#111c46', '#25386c', '#4c6590'],
  ['#164a5c', '#3a8482', '#8cc49c', '#e8ecb4'], ['#4a1430', '#94303a', '#d8603a', '#ffb058'], ['#3a5a88', '#6e94b8', '#b0c8d0', '#f0e8d4'],
]
const FAR: Color[][] = [
  ['#6a2c34', '#a84e38', '#d8803e', '#f4b45c'], ['#2c1a40', '#54305a', '#8a4c62', '#b87060'], ['#0c1230', '#1c284e', '#34466e', '#5a7090'],
  ['#1c4438', '#38704a', '#6c9c54', '#b4c870'], ['#4a1a2c', '#842c30', '#b8502e', '#e88a40'], ['#40604c', '#6a8a5c', '#a0ac70', '#d8cc8c'],
]
const SAND: Color[][] = [
  ['#5c2420', '#a04a24', '#dc8434', '#ffc468'], ['#301c38', '#643848', '#a86250', '#dc9c6c'], ['#121834', '#2a3658', '#50648a', '#94aac0'],
  ['#143020', '#2c5a30', '#5c8a3c', '#a8c05c'], ['#3c1420', '#7c2c24', '#c05c2c', '#f4a04c'], ['#38442c', '#687a40', '#b0a458', '#ecd08c'],
]
const WORM: Color[] = ['#1c100e', '#442618', '#7a4a2a', '#b07c48', '#e4bc80']

interface Dune { x: number; w: number; h: number }

export const dune: SceneArt = (p) => {
  const r = rng(10191)
  for (let y = 0; y < 170; y++) for (let x = 0; x < W; x++) p.set(x, y, shade(SKY[eraAt(x, y)], y / 158, x, y))
  p.oval(28, 112, 19, 19, '#fff0b4'); p.glow(28, 112, 74, '#ffd070', 0.5)
  for (let i = 0; i < 190; i++) { const x = 100 + r() * 180, y = r() * 116; if (r() < 1 - Math.abs(x - 200) / 100) p.set(x, y, r() < 0.25 ? '#ffffff' : '#8a98c8') }

  // Two moons: the one with a hand on it, and the one with a mouse
  const moon = (x: number, y: number, s: number) => { p.glow(x, y, s * 2.6, '#c8d0f0', 0.32); p.oval(x, y, s, s, (a, b) => shade(['#8a88a8', '#c4c0d0', '#f4ecdc'], 0.75 - (a - x + b - y) / (s * 4), a, b)) }
  moon(158, 38, 15); moon(212, 24, 9)
  p.poly([[153, 37], [163, 37], [162, 46], [154, 46]], '#8884a4'); for (let i = 0; i < 4; i++) p.rect(153 + i * 2.7, 29 + Math.abs(i - 1.4), 2, 9, '#8884a4'); p.line(152, 41, 149, 37, '#8884a4', 2)
  p.oval(212, 26, 4, 2.5, '#8884a4'); p.oval(208, 24, 2, 2, '#8884a4'); p.rect(207, 19, 1, 4, '#8884a4'); p.rect(209, 19, 1, 4, '#8884a4'); p.path([[216, 26], [219, 23], [218, 19]], '#8884a4')

  // A range of dunes on level sand. Each has a lit side and a shadow side that meet along a
  // wandering crest, and melts into the ground at its foot.
  const range = (base: number, list: Dune[], pals: Color[][], ripple: number, melt = 12) => {
    const top = new Float32Array(W).fill(base)
    const grain = (x: number, d: number) => ripple * Math.sin(d * 1.05 + Math.sin(x / 13) * 2.4 + x / 21)
    for (let x = 0; x < W; x++) for (let y = base; y < H; y++) p.set(x, y, shade(pals[eraAt(x, y)], 0.58 - (y - base) / 200 + grain(x, y - base), x, y))
    for (const d of [...list].sort((a, b) => b.h - a.h)) for (let x = Math.max(0, Math.ceil(d.x - d.w)); x < Math.min(W, d.x + d.w); x++) {
      const k = 1 - Math.abs(x - d.x) / d.w, y0 = base - d.h * k * k * (2.2 - 1.2 * k)
      top[x] = Math.min(top[x], y0)
      for (let y = Math.round(y0); y < base + melt; y++) {
        const depth = y - y0, down = y - base + d.h, crest = d.x + Math.sin(down / 8 + d.x) * 4 + down * 0.5
        const side = (x < crest ? 0.8 : 0.24) + (depth < 1.5 ? 0.18 : 0) - depth / 200, m = Math.max(0, Math.min(1, (y - base + melt) / (melt * 2)))
        if (m > 0.5 && bayer(x, y) < (m - 0.5) * 2) continue
        p.set(x, y, shade(pals[eraAt(x, y)], side * (1 - m) + 0.58 * m + grain(x, depth), x, y))
      }
    }
    return top
  }
  // Sand heaped up where something enormous goes under it
  const heap = (f: Pix, x: number, y: number, w: number, h: number, t = 0) => {
    for (let a = Math.ceil(-w); a <= w; a++) {
      const k = 1 - (a / w) ** 2, up = y - h * k - Math.sin(a * 0.9 + t * 3) * 0.7 * k
      for (let b = Math.round(up); b < y + h * 0.6 * k; b++) f.set(x + a, b, shade(SAND[eraAt(Math.max(0, Math.min(W - 1, Math.round(x + a))), b)], 0.74 - (a + w) / w * 0.22 - (b - up) / (h * 5) + (b - up < 1.5 ? 0.2 : 0) + 0.08 * Math.sin((b - up) * 1.3 + a / 5), Math.round(x + a), b))
    }
  }

  // The city under the Shield Wall
  p.poly([[0, 118], [16, 112], [34, 116], [52, 108], [70, 114], [84, 128], [96, 158], [0, 158]], (x, y) => shade(['#4a1e2c', '#7c3834', '#b0603c'], 0.75 - (x % 17) / 34 - (y - 108) / 130, x, y))
  for (const [x, w, y] of [[2, 14, 98], [18, 22, 84], [42, 12, 96], [56, 9, 104]]) { p.poly([[x, 126], [x + 3, y], [x + w - 3, y], [x + w, 126]], (a, b) => shade(['#5a2430', '#a0523a', '#e09a54'], 0.85 - (a - x) / w * 0.8, a, b)); p.rect(x + 2, y - 2, w - 4, 2, '#f4bc70'); for (let i = 0; i < w / 5 - 1; i++) for (let b = y + 6; b < 120; b += 8) if (r() < 0.6) p.rect(x + 4 + i * 4, b, 1, 3, '#ffe8a0') }
  p.rect(28, 66, 2, 18, '#a0523a'); p.rect(27, 64, 4, 2, '#f4bc70')

  // Chapterhouse, white on its hill
  range(160, [{ x: 20, w: 60, h: 14 }, { x: 118, w: 56, h: 20 }, { x: 196, w: 60, h: 24 }, { x: 262, w: 44, h: 18 }, { x: 322, w: 50, h: 25 }, { x: 392, w: 48, h: 16 }, { x: 456, w: 60, h: 24 }], FAR, 0.04)
  p.poly([[440, 141], [442, 96], [456, 96], [458, 141]], (x, y) => shade(['#8a94a8', '#ccd0d4', '#fff8ea'], 0.9 - (x - 440) / 20, x, y)); p.poly([[439, 97], [449, 82], [459, 97]], '#5a4a78'); p.rect(449, 76, 1, 7, '#5a4a78')
  p.poly([[456, 142], [456, 114], [478, 114], [478, 142]], (x, y) => shade(['#8a94a8', '#ccd0d4', '#fff8ea'], 0.7 - (x - 456) / 60, x, y)); p.rect(455, 112, 25, 3, '#5a4a78'); for (let i = 0; i < 4; i++) { p.rect(459 + i * 5, 121, 2, 6, '#3a4868'); p.rect(459 + i * 5, 131, 2, 6, '#3a4868') } for (let y = 102; y < 134; y += 9) p.rect(448, y, 3, 5, '#3a4868')

  range(196, [{ x: -6, w: 70, h: 28 }, { x: 88, w: 56, h: 20 }, { x: 172, w: 64, h: 30 }, { x: 236, w: 42, h: 22 }, { x: 340, w: 46, h: 20 }, { x: 420, w: 54, h: 22 }, { x: 494, w: 56, h: 20 }], SAND, 0.07)

  // The green valley, and the river that never should have been there
  for (let y = 168; y < 236; y++) { const k = (y - 168) / 68, cx = 292 + Math.sin(k * 5) * 13, w = 3 + k * 17; for (let x = cx - w; x < cx + w; x++) p.set(x, y, shade(['#1c5068', '#3a8490', '#84c4b4', '#e0f0cc'], 0.75 - k * 0.3 + 0.14 * Math.sin(y * 1.1), x, y)) }
  for (let i = 0; i < 40; i++) { const x = 250 + r() * 84, y = 176 + r() * 40, k = (y - 168) / 68; if (Math.abs(x - 292 - Math.sin(k * 5) * 13) > 8 + k * 18) p.blob([[x, y, 2 + r() * 3], [x + 3, y + 1, 2 + r() * 2]], ['#0c2418', '#1c4828', '#3c7434', '#84a848'], [-0.5, -0.8], 0.4, i + 1) }

  // Part of a worm: a tube along a path, ringed like armor. `slide` moves the rings.
  const tube = (f: Pix, at: (k: number) => [number, number], length: number, radius: (k: number) => number, pal: Color[], slide: number, keep?: (x: number, y: number) => boolean) => {
    const steps = Math.ceil(length * 1.6)
    let [ox, oy] = at(0)
    for (let i = 1; i <= steps; i++) {
      const k = i / steps, [x, y] = at(k), d = Math.hypot(x - ox, y - oy) || 1, nx = -(y - oy) / d, ny = (x - ox) / d, rad = radius(k)
      const ring = (((k * length + slide) % 8) + 8) % 8
      const out = ring < 1.4 ? -1 : ring > 6 ? 0.8 : 0
      for (let o = -rad - out; o <= rad + out; o += 0.7) {
        const px = x + nx * o, py = y + ny * o, across = o / rad
        if (keep && !keep(px, py)) continue
        const light = -(nx * across * 0.55 + ny * across * 0.85)
        f.set(px, py, shade(pal, 0.42 + light * 0.42 - Math.abs(across) ** 4 * 0.22 - (ring < 1.4 ? 0.3 : 0) + (ring > 6 ? 0.1 : 0), Math.round(px), Math.round(py)))
      }
      ox = x; oy = y
    }
  }
  const arch = (cx: number, base: number, rx: number, ry: number) => (k: number): [number, number] => [cx - Math.cos(k * Math.PI) * rx, base - Math.sin(k * Math.PI) * ry]

  // In the fourth book the worm's back has become a bridge, with grass on it
  tube(p, arch(292, 206, 47, 50), 160, () => 9, ['#1c2420', '#3a4838', '#66705a', '#98a078'], 0)
  for (let i = 0; i < 150; i++) { const k = 0.04 + r() * 0.92, a = k * Math.PI, d = 7 + r() * 4; p.set(292 - Math.cos(a) * (47 + d), 206 - Math.sin(a) * (50 + d), r() < 0.5 ? '#5c8a3c' : '#a8c05c') }
  for (let i = 0; i < 16; i++) { const a = (0.15 + r() * 0.7) * Math.PI, x = 292 - Math.cos(a) * 38, y = 206 - Math.sin(a) * 41; p.line(x, y, x, y + 4 + r() * 10, '#3c7434') }   // vines

  heap(p, 246, 208, 17, 8); heap(p, 339, 208, 17, 8)

  // The orchard, row by row, with the sand already in it
  const apples: [number, number][] = []
  for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) {
    const x = 418 + i * 19 + row * 5, y = 186 + row * 13, dry = i + row * 0.4 < 1.2
    p.rect(x - 1, y, 2, 9, '#3c2a24'); if (dry) { p.path([[x, y + 1], [x - 5, y - 6], [x - 7, y - 11]], '#4a342a'); p.path([[x, y], [x + 4, y - 7], [x + 8, y - 9]], '#4a342a'); p.line(x, y, x + 1, y - 11, '#4a342a'); continue }
    p.blob([[x, y - 5, 7], [x - 5, y - 2, 4], [x + 5, y - 2, 4]], ['#143020', '#28582c', '#50843a', '#a0b850'], [-0.6, -0.7], 0.35, i * 7 + row); for (let q = 0; q < 4; q++) { const a = x + r() * 12 - 6, b = y - 8 + r() * 8; p.rect(a, b, 2, 2, '#d8402c'); apples.push([a, b]) }
  }

  const front = range(240, [{ x: 60, w: 110, h: 22 }, { x: 186, w: 84, h: 26 }, { x: 330, w: 72, h: 15 }, { x: 452, w: 84, h: 17 }], SAND, 0.1)
  // His footsteps, going one way
  for (let i = 0; i < 17; i++) { const x = 84 + i * 4.3, y = 236 - i * 0.55 + (i % 2) * 2; p.rect(x, y, 2, 1, '#3c1c30') }

  // Rock in the corner, and a sietch inside it
  p.poly([[0, 196], [14, 190], [30, 200], [44, 218], [66, 230], [84, 252], [90, 270], [0, 270]], (x, y) => shade(['#1c0c14', '#40201f', '#74402c', '#b06c3c'], 0.62 - (x + y - 190) / 260 + 0.2 * Math.sin(x / 5 + Math.sin(y / 6) * 2) * Math.sin(y / 4), x, y))
  p.poly([[8, 262], [10, 234], [20, 226], [34, 230], [40, 244], [42, 262]], '#14080c'); p.poly([[12, 262], [14, 240], [24, 232], [34, 238], [37, 262]], (x, y) => shade(['#40180f', '#9c4a1c', '#f0a040'], 0.2 + (y - 232) / 40 - Math.abs(x - 25) / 40, x, y))

  const cloak = (f: Pix, x: number, y: number, h: number, c: Color, dark: Color, wind: number) => {
    f.poly([[x - 2, y - h], [x + 2, y - h], [x + 4, y], [x - 4 - wind, y]], c); f.line(x + 2, y - h + 2, x + 3, y - 1, dark); f.oval(x, y - h - 1, 2, 2.4, c); f.set(x + 1, y - h - 1, '#c88a60')
  }
  const puffs = (f: Pix, x: number, y: number, t: number, n: number, seed: number, c: Color) => {
    for (let i = 0; i < n; i++) { const k = (t * 0.55 + i / n + seed) % 1, side = i % 2 ? 1 : -1, a = x + side * (4 + k * 20) + Math.sin(i * 5) * 4; f.glow(a, y - Math.sin(k * 2.6) * 13, 3 + k * 7, c, 0.42 * (1 - k)); f.set(a + side * 3, y - Math.sin(k * 3) * 19, c) }
  }
  const inFront = (x: number, y: number) => x < 0 || x >= W || y < front[Math.max(0, Math.min(W - 1, Math.round(x)))]

  return (f, t) => {
    // Ornithopters over the city
    for (const [x0, y0, s, sp] of [[0, 46, 1, 9], [70, 74, 0.7, 6]]) {
      const x = ((x0 + t * sp) % 190) - 26, y = y0 + Math.sin(t * 0.8 + x0) * 3, wing = Math.sin(t * 13) * 7 * s; if (x > 130) continue
      f.poly([[x - 9 * s, y], [x + 7 * s, y - 2 * s], [x + 11 * s, y + 1], [x + 5 * s, y + 4 * s], [x - 4 * s, y + 3 * s]], '#3a1c28'); f.line(x - 9 * s, y, x - 18 * s, y - 2, '#3a1c28', 1.5); f.rect(x + 5 * s, y - 1, 4 * s, 2, '#a8e0e8')
      for (const o of [-2, 2]) { f.line(x + o, y, x + o - 9 * s, y - wing - 3, '#e0a070'); f.line(x + o, y, x + o + 5 * s, y - wing * 0.9 - 4, '#e0a070') }
    }

    // The worm, first coil: riders on its back
    const slide = -t * 11, coil = arch(112, 214, 48, 74)
    tube(f, coil, 200, (k) => 13 + Math.sin(k * 3.14) * 2, WORM, slide, inFront)
    for (const [i, k] of [0.36, 0.45, 0.53].entries()) { const [x, y] = coil(k), a = k * Math.PI, bx = x - Math.cos(a) * 15, by = y - Math.sin(a) * 15; cloak(f, bx, by + 1, 10, i === 1 ? '#5a4a58' : '#3c3444', '#1c1624', 2 + Math.sin(t * 5 + i) * 2); f.line(bx + 2, by - 5, bx + 7, by + 3, '#d8d0c0') }
    heap(f, 64, 217, 25, 10, t); heap(f, 160, 217, 25, 10, t)
    puffs(f, 64, 212, t, 12, 0, '#e8a45c'); puffs(f, 160, 214, t, 12, 0.3, '#b87c60')

    // The boy who took the desert for a skin, leaping from crest to crest; his sister watches
    const j = (t * 0.42) % 1, hop = Math.floor(t * 0.42) % 3, gx = 184 + (hop + j) * 19, gy = 176 - Math.sin(j * Math.PI) * 23 + Math.abs(gx - 212) * 0.12
    for (let i = 1; i < 6; i++) { const k = Math.max(0, j - i * 0.05); f.mix(184 + (hop + k) * 19, 172 - Math.sin(k * Math.PI) * 23, '#ffe08a', 0.7 - i * 0.12) }
    f.glow(gx, gy - 4, 15, '#ffc850', 0.5); f.line(gx - 1, gy - 8, gx + 1, gy - 3, '#ffd870', 3); f.oval(gx, gy - 10, 2, 2, '#ffe8a8'); f.line(gx + 1, gy - 3, gx + 5, gy - (j < 0.5 ? 0 : 3), '#e8a83c', 1.5); f.line(gx, gy - 3, gx - 5, gy + (j < 0.5 ? 2 : -1), '#e8a83c', 1.5); f.line(gx, gy - 7, gx + 5, gy - 10, '#ffd870'); f.line(gx, gy - 7, gx - 4, gy - 9, '#ffd870')
    cloak(f, 226, 184, 9, '#6a7898', '#2c3658', 1 + Math.sin(t * 3))

    // The God Emperor's procession, crossing the bridge as it has for three thousand years
    for (let i = 0; i < 26; i++) { const y = 170 + (i * 23) % 62, k = (y - 168) / 68, x = 292 + Math.sin(k * 5) * 13 + Math.sin(t * 0.9 + i * 2) * k * 13; f.rect(x, y, 2 + k * 5, 1, '#f0f8dc') }
    const walk = (t * 0.022) % 1.3 - 0.15
    for (let i = 0; i < 7; i++) {
      const k = walk + (i - 3) * 0.052; if (k < 0.1 || k > 0.9) continue
      const a = k * Math.PI, x = 292 - Math.cos(a) * 57, y = 206 - Math.sin(a) * 60 + 1
      if (i === 3) { f.rect(x - 8, y - 3, 16, 3, '#c89a44'); f.oval(x - 5, y, 2, 2, '#4a3420'); f.oval(x + 5, y, 2, 2, '#4a3420'); for (let q = 0; q < 6; q++) f.oval(x - 6 + q * 2.2, y - 6 - Math.sin(q * 0.8 + t) * 0.7, 3, 3, q % 2 ? '#d8c0a0' : '#b89a78'); f.oval(x + 8, y - 9, 3, 3.4, '#e8c8b0'); f.set(x + 9, y - 9, '#1c4aa8') }
      else { const b = Math.round(Math.sin(t * 5 + i)) * 0.5; f.rect(x - 1, y - 7 - b, 3, 7, i % 2 ? '#2c4a88' : '#a8343a'); f.oval(x, y - 9 - b, 1.5, 1.5, '#d8a888'); f.line(x + 2, y - 13, x + 2, y, '#e8dcc0'); if (i === 1 || i === 5) f.poly([[x + 2, y - 17], [x + 9 + Math.sin(t * 4 + i), y - 15], [x + 2, y - 12]], '#2c8a5c') }
    }

    // The last coil comes all the way up, for a girl who isn't afraid of it
    const sway = Math.sin(t * 0.6) * 5, bow = Math.sin(t * 0.6 + 1) * 3
    const neck = (k: number): [number, number] => [386 - Math.sin(k * 2.5) * -15 - k * k * 26 + sway * k, 214 - k * 134 + bow * k]
    tube(f, neck, 150, (k) => 23 - Math.sin(k * 3.14) * 3, WORM, slide)
    const [mx, my] = neck(1), gape = 1 + Math.sin(t * 0.9) * 0.05
    f.oval(mx - 1, my, 25, 25, (x, y) => shade(WORM, 0.72 - (x - mx + (y - my) * 1.2) / 90 + 0.14 * Math.sin(Math.atan2(y - my, x - mx) * 9), x, y))
    f.oval(mx - 2, my + 1, 20 * gape, 20 * gape, '#2c0c0c'); f.oval(mx - 2, my + 1, 15 * gape, 15 * gape, (x, y) => shade(['#ffb040', '#e0561c', '#7c1c14', '#2c0c0c'], Math.hypot(x - mx + 2, y - my - 1) / 15, x, y))
    for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 22; i++) { const a = i * 0.2856 + ring * 0.14 + t * 0.06 * (ring % 2 ? 1 : -1), out = (20 - ring * 4.5) * gape, len = 6 - ring * 1.4; f.line(mx - 2 + Math.cos(a) * out, my + 1 + Math.sin(a) * out, mx - 2 + Math.cos(a + 0.08) * (out - len), my + 1 + Math.sin(a + 0.08) * (out - len), ring ? '#d8c8b0' : '#fff8e8') }
    f.glow(mx - 2, my + 1, 34, '#ff9030', 0.24 + 0.06 * Math.sin(t * 3))
    heap(f, 387, 219, 42, 14, t)
    puffs(f, 366, 212, t, 14, 0.1, '#f0a050'); puffs(f, 408, 212, t, 14, 0.6, '#e0b070')
    for (let i = 0; i < 9; i++) { const k = (t * 0.4 + i / 9) % 1, x = mx + 14 + i * 3 - k * 6; f.rect(x, my + 20 + k * k * 110, 1, 3, '#e8b060') }   // sand pouring off

    // The near dunes go back in front of the coils
    for (let x = 40; x < 430; x++) for (let y = Math.round(front[x]); y < H; y++) f.data[y * W + x] = p.data[y * W + x]

    const beat = t * 3.2, dy = Math.abs(Math.sin(beat)) * 4, dx = 332 + Math.sin(beat / 2) * 5, up = Math.sin(beat), ground = front[332] + 4
    f.poly([[dx - 2, ground - 13 - dy], [dx + 2, ground - 13 - dy], [dx + 5 + up * 2, ground - 4 - dy], [dx - 5 + up * 2, ground - 4 - dy]], '#f0e4d0'); f.oval(dx, ground - 16 - dy, 2.4, 2.6, '#a86c48'); f.path([[dx, ground - 18 - dy], [dx - 3 - up * 3, ground - 15 - dy], [dx - 4 - up * 5, ground - 11 - dy]], '#4a2a20', 2)
    f.line(dx - 2, ground - 12 - dy, dx - 8, ground - 14 - dy - up * 5, '#a86c48', 1.5); f.line(dx + 2, ground - 12 - dy, dx + 8, ground - 14 - dy + up * 5, '#a86c48', 1.5); f.line(dx - 1, ground - 4 - dy, dx - 3 - up * 2, ground, '#a86c48'); f.line(dx + 1, ground - 4 - dy, dx + 3 - up * 2, ground - (up > 0 ? 3 : 0), '#a86c48')

    // A man with no eyes, walking into the desert
    const pace = (t * 1.5) % 26, wx = 152 + pace, wy = front[Math.round(wx)] + 9, step = Math.sin(t * 3)
    for (let i = 0; i < pace / 4.3; i++) f.rect(153 + i * 4.3, wy + (i % 2) * 2, 2, 1, '#3c1c30')
    f.poly([[wx - 3, wy - 19], [wx + 3, wy - 19], [wx + 4, wy - 3], [wx - 7 - Math.sin(t * 2) * 2, wy - 2]], '#4c4258'); f.poly([[wx + 1, wy - 19], [wx + 3, wy - 19], [wx + 4, wy - 3], [wx + 1, wy - 3]], '#2a2236'); f.oval(wx, wy - 22, 3.4, 3.8, '#4c4258'); f.rect(wx + 1, wy - 23, 3, 3, '#c88a60'); f.rect(wx, wy - 23, 4, 1, '#f0e8dc'); f.line(wx - 1, wy - 3, wx - 1 + step * 2, wy, '#1c1624', 2); f.line(wx + 1, wy - 3, wx + 1 - step * 2, wy, '#1c1624', 2); f.line(wx + 4, wy - 13, wx + 9 + step, wy, '#8a6a48'); f.line(wx + 1, wy - 15, wx + 5, wy - 12, '#4c4258', 2)

    // Over the orchard, a ship you can't quite see; under it, someone in black who knows
    const sx = 432 + Math.sin(t * 0.17) * 10, sy = 44 + Math.sin(t * 0.4) * 3
    for (let y = -9; y <= 9; y++) for (let x = -34; x <= 34; x++) { const d = (x / 34) ** 2 + (y / 9) ** 2; if (d > 1) continue; const X = Math.round(sx + x), Y = Math.round(sy + y); if (X >= W) continue; const bent = f.get(X, Y + 14 + Math.round(Math.sin(x / 4 + t * 2) * 3)); f.set(X, Y, d > 0.86 && bayer(X, Y) < 0.4 + 0.3 * Math.sin(t + x / 6) ? '#ffffff' : mixed(bent, '#dce8f4', 0.1 + 0.12 * (1 - y / 9))) }
    cloak(f, 440, 238, 14, '#1c1824', '#0a0810', 1 + Math.sin(t * 2)); f.set(441, 223, '#e0b898')
    apples.forEach(([x, y], i) => { const k = (t * 0.11 + i * 0.29) % 1; if (i % 5 === 0 && k > 0.8) f.rect(x, y + ((k - 0.8) * 5) ** 2 * 18, 2, 2, '#d8402c') })

    // Eyes in the sietch, blue in blue
    f.glow(25, 252, 30 + Math.sin(t * 7) * 1.5, '#ffa040', 0.3)
    for (const [i, x] of [17, 29].entries()) { const h = 17 + i * 3; f.poly([[x - 3, 262 - h], [x + 4, 262 - h], [x + 6, 262], [x - 5, 262]], '#1c1018'); f.oval(x + 0.5, 261 - h, 3.5, 4, '#1c1018'); if ((t * 0.31 + i * 0.4) % 1 > 0.05) { f.rect(x - 1, 260 - h, 1, 1, '#4ab0ff'); f.rect(x + 2, 260 - h, 1, 1, '#4ab0ff') } }
    // A desert mouse, and the thumper it's wary of
    const thump = (t * 1.1) % 1, th = thump < 0.15 ? 3 : 0, hopm = Math.max(0, Math.sin(t * 1.7)) ** 6 * 6
    f.rect(118, 243 + th, 5, 9, '#4a4048'); f.rect(119, 236 + th, 3, 8, '#a89a90'); f.rect(120, 251, 1, 7, '#1c1624'); if (thump < 0.6) f.ring(120, 257, thump * 34, '#ffd89a', 1, 0.24)
    f.oval(96, 253 - hopm, 4, 3, '#b88a5c'); f.oval(100, 250 - hopm, 2.4, 2.2, '#c89a6c'); f.rect(99, 245 - hopm, 1, 4, '#e0b088'); f.rect(101, 245 - hopm, 1, 4, '#e0b088'); f.set(101, 250 - hopm, '#1c0c14'); f.path([[92, 253 - hopm], [87, 250 - hopm], [84, 252 - hopm]], '#8a6040'); f.rect(94, 255 - hopm / 2, 5, 1, '#8a6040')

    // Spice on the wind
    f.fall(t, 85, 77, (x, y, i) => { if (y < 90) return; const c = i % 4 ? '#f0a040' : '#ffe0a0'; f.mix(x, y, c, 0.8); f.mix(x - 1, y, c, 0.35); if (i % 9 === 0) f.glow(x, y, 4, '#ff9a30', 0.5) }, { vx: 22, vy: 3, sway: 7 })
  }
}
